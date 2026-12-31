/**
 * Lykke Hundesenter – kobler nettsiden til regnearket.
 * Limes inn i regnearket under Utvidelser > Apps Script. Se LESMEG.md.
 */
const FANER = ['Siste nytt', 'Neste kurs', 'Kurs', 'Kalender', 'Priser', 'Regler', 'Om oss', 'Innstillinger'];
const BOOK = 'Bookinger';
const MAKS_TIMER = 6;
const PAAMELD = 'Påmeldinger';
const PAAMELD_KOL = ['Ref', 'Status', 'Kurs', 'Første kursdag', 'Navn', 'Mobil', 'E-post', 'Hund', 'Melding', 'Opprettet'];

function doGet(e) {
  try {
    const m = String((e && e.parameter && e.parameter.m) || '');
    const innhold = {};
    FANER.forEach(f => innhold[f] = les_(f));
    const opptatt = bookinger_().filter(b => b.dato.indexOf(m) === 0).map(b => nokkel_(b.dato, b.fra));
    return svar_({ innhold: innhold, opptatt: opptatt, meldt: meldt_() });
  } catch (x) { console.error(x); return svar_({ feil: 'Klarte ikke å lese regnearket.' }); }
}

function doPost(e) {
  const laas = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    laas.waitLock(15000); // hindrer at to får samme time
    if (d.handling === 'book') return svar_(book_(d));
    if (d.handling === 'avbestill') return svar_(avbestill_(d));
    if (d.handling === 'meldpaa') return svar_(meldpaa_(d));
    if (/^admin/.test(String(d.handling))) return svar_(admin_(d)); // se Admin.gs
    return svar_({ feil: 'Ukjent handling.' });
  } catch (x) { console.error(x); return svar_({ feil: 'Noe gikk galt. Prøv igjen, eller ta kontakt med oss.' }); }
  finally { try { laas.releaseLock(); } catch (x) {} }
}

function book_(d) {
  const inn = innstillinger_(), navn = kort_(d.name, 80), mobil = kort_(d.phone, 16), epost = kort_(d.email, 120);
  const pers = Math.min(6, Math.max(1, parseInt(d.persons, 10) || 1)), apner = tall_(inn['Åpner kl.'], 8), stenger = tall_(inn['Stenger kl.'], 22);
  const timer = Array.from(new Set(Array.isArray(d.slots) ? d.slots.map(String) : []));
  if (!navn || !/^[+0-9 ]{8,16}$/.test(mobil)) return { feil: 'Fyll inn navn og et gyldig mobilnummer.' };
  if (epost && !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(epost)) return { feil: 'E-postadressen ser ikke riktig ut.' };
  if (!timer.length || timer.length > MAKS_TIMER) return { feil: 'Du kan reservere fra 1 til ' + MAKS_TIMER + ' timer om gangen.' };

  const tatt = new Set(bookinger_().map(b => nokkel_(b.dato, b.fra))), kal = les_('Kalender'), opptatt = [], rader = [];
  const ref = Utilities.getUuid(), pris = tall_(inn['Pris per time per person'], 80) * pers, naa = new Date();
  for (const k of timer) {
    const t = k.match(/^(\d{4}-\d\d-\d\d)_0_(\d\d?)$/);
    if (!t) return { feil: 'Ugyldig time.' };
    const h = Number(t[2]);
    if (h < apner || h >= stenger || tid_(t[1], h) <= naa) return { feil: 'En av timene kan ikke bookes lenger. Last siden på nytt.' };
    if (tatt.has(k) || sperret_(kal, t[1], h)) opptatt.push(k);
    rader.push([ref, 'Booket', t[1], h, trygg_(navn), trygg_(mobil), trygg_(epost), pers, pris, naa]);
  }
  if (opptatt.length) return { opptatt: opptatt };

  const ark = ark_(BOOK);
  ark.getRange(ark.getLastRow() + 1, 1, rader.length, rader[0].length).setValues(rader);
  SpreadsheetApp.flush();

  const liste = rader.map(r => r[2].split('-').reverse().join('.') + ' kl. ' + r[3] + '–' + (r[3] + 1)).join('\n');
  epost_(inn['E-post'], 'Ny booking av treningshallen', navn + ', ' + mobil + ', ' + pers + ' person(er)\n\n' + liste + '\n\nSum: ' + pris * rader.length + ' kr');
  epost_(epost, 'Timen din hos Lykke Hundesenter', 'Takk for bestillingen. Du har reservert:\n\n' + liste + '\n\nSum: ' + pris * rader.length + ' kr\n\nMå du avbestille, gjør du det under «Mine timer» på nettsiden eller tar kontakt med oss.');
  return { ref: ref };
}

function avbestill_(d) {
  const inn = innstillinger_(), frist = tall_(inn['Avbestillingsfrist i timer'], 24) * 36e5, treff = bookinger_().filter(b => d.ref && b.ref === String(d.ref));
  if (!treff.length) return { ok: true };
  if (treff.some(b => tid_(b.dato, b.fra) - new Date() < frist)) return { feil: 'Avbestillingsfristen er ute. Ta kontakt med oss.' };
  const ark = ark_(BOOK), kol = kolonner_(ark)['Status'];
  treff.forEach(b => ark.getRange(b.rad, kol).setValue('Avbestilt'));
  epost_(inn['E-post'], 'Avbestilling av treningshallen', treff.map(b => b.navn + ': ' + b.dato + ' kl. ' + b.fra).join('\n'));
  return { ok: true };
}

// ---------- Påmelding til kurs ----------
function paameldark_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(); let a = ss.getSheetByName(PAAMELD);
  if (!a) { a = ss.insertSheet(PAAMELD); a.getRange(1, 1, 1, PAAMELD_KOL.length).setValues([PAAMELD_KOL]); }
  return a;
}
function paameldte_() { paameldark_(); return les_(PAAMELD).filter(r => String(r['Status']).toLowerCase() === 'påmeldt'); }
function meldt_() { const o = {}; paameldte_().forEach(r => { const k = r['Kurs'] + '|' + r['Første kursdag']; o[k] = (o[k] || 0) + 1; }); return o; }
function meldpaa_(d) {
  const inn = innstillinger_(), kurs = kort_(d.kurs, 120), start = kort_(d.start, 120), navn = kort_(d.name, 80), mobil = kort_(d.phone, 16), epost = kort_(d.email, 120), hund = kort_(d.dog, 120), melding = kort_(d.text, 500);
  if (!navn || !/^[+0-9 ]{8,16}$/.test(mobil)) return { feil: 'Fyll inn navn og et gyldig mobilnummer.' };
  if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(epost)) return { feil: 'E-postadressen ser ikke riktig ut.' };
  const idag = Utilities.formatDate(new Date(), sone_(), 'yyyy-MM-dd'), dager = r => String(r['Kursdager'] || '').split('\n').map(x => x.trim()).filter(x => x);
  const r = les_('Neste kurs').filter(x => x['Kurs'] === kurs && (dager(x)[0] || '') === start && (!dato_(x['Siste dag'] || '') || dato_(x['Siste dag']) >= idag))[0];
  if (!r) return { feil: 'Kurset er ikke lenger åpent for påmelding. Last siden på nytt.' };
  const alle = (paameldark_(), les_(PAAMELD)).filter(x => x['Kurs'] === kurs && x['Første kursdag'] === start && String(x['Status']).toLowerCase() !== 'avmeldt');
  if (alle.some(x => x['E-post'].toLowerCase() === epost.toLowerCase() && x['Hund'].toLowerCase() === hund.toLowerCase())) return { feil: 'Denne hunden er allerede påmeldt kurset med samme e-post.' };
  const maks = Number((String(r['Plasser'] || '').match(/\d+/) || [])[0]) || 0, vent = maks > 0 && alle.filter(x => String(x['Status']).toLowerCase() === 'påmeldt').length >= maks;
  const ark = paameldark_();
  ark.getRange(ark.getLastRow() + 1, 1, 1, PAAMELD_KOL.length).setValues([[Utilities.getUuid(), vent ? 'Venteliste' : 'Påmeldt', kurs, start, trygg_(navn), trygg_(mobil), trygg_(epost), trygg_(hund), trygg_(melding), new Date()]]);
  SpreadsheetApp.flush();
  epost_(inn['E-post'], (vent ? 'Venteliste: ' : 'Ny påmelding: ') + kurs, navn + ', ' + mobil + ', ' + epost + '\nHund: ' + hund + (melding ? '\nMelding: ' + melding : ''));
  const info = kurs + '\n\n' + dager(r).join('\n') + (r['Pris'] ? '\n\nPris: ' + r['Pris'] + (/^\d+$/.test(r['Pris']) ? ' kr' : '') : '') + (r['Betaling'] ? '\nBetaling: ' + r['Betaling'] : '');
  epost_(epost, vent ? 'Du står på venteliste hos Lykke Hundesenter' : 'Du er påmeldt hos Lykke Hundesenter', (vent ? 'Kurset er fullt, og du står på venteliste til:\n\n' : 'Takk for påmeldingen til:\n\n') + info + '\n\nMå du melde deg av, svar på denne e-posten eller ring oss.');
  return { ok: true, venteliste: vent };
}

// ---------- Hjelpere ----------
function ark_(navn) { const a = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(navn); if (!a) throw new Error('Mangler fanen ' + navn); return a; }
function sone_() { return SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone(); }
function tekst_(v) {
  if (Object.prototype.toString.call(v) !== '[object Date]') return String(v == null ? '' : v).trim();
  return Utilities.formatDate(v, sone_(), v.getFullYear() < 1901 ? 'HH:mm' : 'yyyy-MM-dd');
}
function kolonner_(ark) { const o = {}; ark.getRange(1, 1, 1, ark.getLastColumn()).getValues()[0].forEach((k, i) => o[String(k).trim()] = i + 1); return o; }
function les_(navn) {
  const v = ark_(navn).getDataRange().getValues(), h = v.shift().map(k => String(k).trim());
  return v.map(r => { const o = {}; h.forEach((k, i) => { if (k) o[k] = tekst_(r[i]); }); return o; }).filter(o => Object.keys(o).some(k => o[k] !== ''));
}
function bookinger_() {
  const v = ark_(BOOK).getDataRange().getValues(), h = v.shift().map(k => String(k).trim()), i = k => h.indexOf(k);
  return v.map((r, n) => ({ rad: n + 2, ref: String(r[i('Ref')]), status: tekst_(r[i('Status')]).toLowerCase(), dato: dato_(tekst_(r[i('Dato')])), fra: parseInt(tekst_(r[i('Fra')]), 10), navn: String(r[i('Navn')]) }))
    .filter(b => b.dato && !isNaN(b.fra) && b.status !== 'avbestilt');
}
function dato_(s) { let m = s.match(/^\d{4}-\d\d-\d\d/); if (m) return m[0]; m = s.match(/^(\d\d?)[./](\d\d?)[./](\d{4})/); return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : ''; }
function sperret_(kal, dato, h) {
  return kal.some(r => {
    const s = dato_(r['Dato'] || ''), a = parseInt(r['Fra'], 10), t = String(r['Til'] || '').match(/^(\d\d?)(?:[:.](\d\d))?/); if (!s || isNaN(a) || !t) return false;
    const n = Math.round((Date.parse(dato) - Date.parse(s)) / 864e5);
    return h >= a && h < Number(t[1]) + (Number(t[2]) ? 1 : 0) && n >= 0 && n % 7 === 0 && n / 7 < Math.max(1, Number(r['Antall uker']) || 1);
  });
}
function tid_(dato, h) { return Utilities.parseDate(dato + ' ' + h, sone_(), 'yyyy-MM-dd H'); }
function nokkel_(d, h) { return d + '_0_' + h; }
function innstillinger_() { const o = {}; les_('Innstillinger').forEach(r => o[r['Navn']] = r['Verdi']); return o; }
function tall_(v, std) { const n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(n) ? std : n; }
function kort_(v, n) { return String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').trim().slice(0, n); }
function trygg_(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; } // hindrer at kundetekst blir formler
function epost_(til, emne, tekst) { if (!til) return; try { if (MailApp.getRemainingDailyQuota() > 0) MailApp.sendEmail(til, emne, tekst, { name: 'Lykke Hundesenter', replyTo: innstillinger_()['E-post'] || undefined }); } catch (x) { console.error(x); } }
function svar_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
