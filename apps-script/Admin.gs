/**
 * Lykke Hundesenter – innlogging og administrasjon fra nettsiden (lykkehundesenter.no/#admin).
 * Innloggingskoden lages i regnearket: Nettside > Lag ny innloggingskode. Bare et avtrykk av koden lagres.
 */
const ADMIN_TIMER = 6; // så lenge varer en innlogging uten bruk
const BOOK_KOL = ['Ref', 'Status', 'Dato', 'Fra', 'Navn', 'Mobil', 'E-post', 'Personer', 'Sum', 'Opprettet'];

function lagKode() {
  const ui = SpreadsheetApp.getUi(), p = PropertiesService.getScriptProperties();
  if (p.getProperty('adminkode') && ui.alert('Lag ny innloggingskode?', 'Den gamle koden slutter å virke, og alle blir logget ut.', ui.ButtonSet.OK_CANCEL) !== ui.Button.OK) return;
  const tegn = 'abcdefghjkmnpqrstuvwxyz23456789', b = avtrykkBytes_(Utilities.getUuid() + Utilities.getUuid() + Utilities.getUuid());
  const kode = b.slice(0, 20).map((n, i) => (i && i % 5 === 0 ? '-' : '') + tegn[(n + 256) % 256 % tegn.length]).join('');
  p.setProperties({ adminkode: avtrykk_(kode), adminrunde: Utilities.getUuid() });
  ui.alert('Ny innloggingskode', kode + '\n\nLagre den i passordlisten din nå. Den vises bare denne ene gangen.\nLogg inn på lykkehundesenter.no/#admin', ui.ButtonSet.OK);
}

function admin_(d) {
  const p = PropertiesService.getScriptProperties(), cache = CacheService.getScriptCache(), runde = p.getProperty('adminrunde');
  if (d.handling === 'admininn') {
    if (!p.getProperty('adminkode')) return { feil: 'Det er ikke laget noen innloggingskode ennå. Åpne regnearket og velg Nettside > Lag ny innloggingskode.' };
    if (avtrykk_(String(d.kode || '').toLowerCase().replace(/\s/g, '')) !== p.getProperty('adminkode')) { Utilities.sleep(800); return { feil: 'Feil kode.' }; }
    const nokkel = Utilities.getUuid() + Utilities.getUuid(); cache.put('adm' + avtrykk_(nokkel), runde, ADMIN_TIMER * 3600);
    return { nokkel: nokkel };
  }
  const plass = 'adm' + avtrykk_(String(d.nokkel || ''));
  if (!runde || cache.get(plass) !== runde) return { feil: 'Du er logget ut. Logg inn på nytt.', utlogget: true };
  cache.put(plass, runde, ADMIN_TIMER * 3600);
  switch (d.handling) {
    case 'adminut': cache.remove(plass); return { ok: true };
    case 'adminhent': return adminHent_();
    case 'adminlagre': return adminLagre_(d);
    case 'adminny': return adminNy_(d);
    case 'adminendre': return adminEndre_(d);
    case 'adminpamelding': return adminPamelding_(d);
    case 'adminbilde': return { lenke: lagreFil_(d.bilde, kort_(d.navn, 60) || 'Bilde') };
  }
  return { feil: 'Ukjent handling.' };
}

function adminHent_() {
  const fra = Utilities.formatDate(new Date(Date.now() - 31 * 864e5), sone_(), 'yyyy-MM-dd');
  const book = rader_(BOOK).filter(r => { const s = String(r.Status).toLowerCase(); return s !== 'avbestilt' && dato_(r.Dato) >= fra; }).map(r => Object.assign(r, { Dato: dato_(r.Dato), Fra: parseInt(r.Fra, 10) }));
  paameldark_(); return { bookinger: book, pameldinger: rader_(PAAMELD) };
}

// Lagrer én fane. Stopper hvis noen har endret den i regnearket i mellomtiden.
function adminLagre_(d) {
  if (FANER.indexOf(d.fane) < 0 || !Array.isArray(d.rader) || !Array.isArray(d.forrige) || d.rader.length > 500) return { feil: 'Ugyldig lagring.' };
  const ark = ark_(d.fane), bredde = ark.getLastColumn(), hoyde = ark.getLastRow(), hode = ark.getRange(1, 1, 1, bredde).getValues()[0].map(k => String(k).trim());
  const kol = (Array.isArray(d.kolonner) ? d.kolonner : []).filter(k => hode.indexOf(k) >= 0); if (!kol.length) return { feil: 'Fant ikke kolonnene i regnearket.' };
  const omr = hoyde > 1 ? ark.getRange(2, 1, hoyde - 1, bredde) : null, v = omr ? omr.getValues() : [], f = omr ? omr.getFormulas() : [];
  const naa = v.map((r, n) => ({ r: r.map((x, i) => f[n][i] || (typeof x === 'string' ? celle_(x) : x)), t: r.map(tekst_) })).filter(x => kol.some(k => x.t[hode.indexOf(k)] !== ''));
  if (naa.length !== d.forrige.length || naa.some((x, n) => kol.some(k => x.t[hode.indexOf(k)] !== String((d.forrige[n] || {})[k] == null ? '' : d.forrige[n][k])))) return { feil: 'Regnearket er endret av noen andre. Trykk «Hent på nytt», og gjør endringen en gang til.' };
  const ut = d.rader.map(r => {
    const g = naa[r._i], rad = g ? g.r.slice() : hode.map(() => '');
    kol.forEach(k => { const i = hode.indexOf(k), ny = String(r[k] == null ? '' : r[k]).slice(0, 20000).replace(/\r/g, '').trim(); if (!g || g.t[i] !== ny) rad[i] = celle_(ny); });
    return rad;
  }).filter(r => r.some(x => x !== ''));
  if (ut.length) ark.getRange(2, 1, ut.length, bredde).setValues(ut);
  if (hoyde - 1 > ut.length) ark.getRange(2 + ut.length, 1, hoyde - 1 - ut.length, bredde).clearContent();
  SpreadsheetApp.flush(); return { ok: true };
}

function adminNy_(d) {
  const b = bookingfelt_(d); if (b.feil) return b;
  const antall = Math.min(14, Math.max(1, parseInt(d.antall, 10) || 1)), pris = tall_(innstillinger_()['Pris per time per person'], 80) * b.personer, ref = Utilities.getUuid(), timer = [];
  for (let i = 0; i < antall; i++) { const o = opptatt_(b.dato, b.fra + i, 0); if (o || b.fra + i > 23) return { feil: 'Kl. ' + (b.fra + i) + ' er opptatt' + (o ? ' (' + o + ')' : '') + '. Ingenting er lagret.' }; timer.push(b.fra + i); }
  const ark = ark_(BOOK), hode = kolonner_(ark), naa = new Date();
  const rader = timer.map(h => { const r = Array(ark.getLastColumn()).fill(''), v = [ref, 'Booket', b.dato, h, celle_(b.navn), celle_(b.mobil), celle_(b.epost), b.personer, pris, naa]; BOOK_KOL.forEach((k, i) => { if (hode[k]) r[hode[k] - 1] = v[i]; }); return r; });
  ark.getRange(ark.getLastRow() + 1, 1, rader.length, rader[0].length).setValues(rader); SpreadsheetApp.flush();
  if (d.varsle) epost_(b.epost, 'Timen din hos Lykke Hundesenter', 'Hei ' + b.navn + '!\n\nVi har reservert treningshallen til deg:\n\n' + timer.map(h => naar_(b.dato, h)).join('\n') + '\n\nSum: ' + pris * timer.length + ' kr\n\nMå du endre eller avbestille, svar på denne e-posten eller ring oss.');
  return { ok: true };
}

function adminEndre_(d) {
  const ark = ark_(BOOK), hode = kolonner_(ark), g = rader_(BOOK).filter(r => r._rad === Number(d.rad))[0], v = d.var || {};
  if (!g || g.Ref !== String(v.Ref || '') || dato_(g.Dato) !== v.Dato || parseInt(g.Fra, 10) !== Number(v.Fra) || String(g.Status).toLowerCase() === 'avbestilt') return { feil: 'Bookingen er endret av noen andre. Trykk «Hent på nytt».' };
  const sett = (k, x) => { if (hode[k]) ark.getRange(g._rad, hode[k]).setValue(x); }, gammel = naar_(v.Dato, Number(v.Fra));
  if (d.avlys) {
    sett('Status', 'Avbestilt'); SpreadsheetApp.flush();
    if (d.varsle) epost_(g['E-post'], 'Timen din er avlyst', 'Hei ' + g.Navn + '!\n\nDenne timen i treningshallen er avlyst:\n\n' + gammel + '\n\nTa kontakt hvis du har spørsmål eller vil ha en ny time.');
    return { ok: true };
  }
  const b = bookingfelt_(d); if (b.feil) return b;
  const flyttet = b.dato !== v.Dato || b.fra !== Number(v.Fra), o = flyttet ? opptatt_(b.dato, b.fra, g._rad) : '';
  if (o) return { feil: 'Den nye timen er opptatt (' + o + '). Ingenting er endret.' };
  if (flyttet) { sett('Dato', b.dato); sett('Fra', b.fra); }
  sett('Navn', celle_(b.navn)); sett('Mobil', celle_(b.mobil)); sett('E-post', celle_(b.epost));
  if (b.personer !== parseInt(g.Personer, 10)) { sett('Personer', b.personer); sett('Sum', tall_(innstillinger_()['Pris per time per person'], 80) * b.personer); }
  SpreadsheetApp.flush();
  if (d.varsle) epost_(b.epost, flyttet ? 'Timen din er flyttet' : 'Bookingen din er endret', 'Hei ' + b.navn + '!\n\n' + (flyttet ? 'Timen din i treningshallen er flyttet.\n\nFra: ' + gammel + '\nTil: ' : 'Bookingen din i treningshallen er oppdatert:\n\n') + naar_(b.dato, b.fra) + '\nAntall personer: ' + b.personer + '\n\nPasser det ikke, svar på denne e-posten eller ring oss.');
  return { ok: true };
}

function adminPamelding_(d) {
  const ark = paameldark_(), hode = kolonner_(ark), g = rader_(PAAMELD).filter(r => r._rad === Number(d.rad))[0], ny = ['Påmeldt', 'Venteliste', 'Avmeldt'].filter(s => s === d.status)[0];
  if (!ny || !g || g.Ref !== String(d.ref || '') || g.Navn !== String(d.navn || '')) return { feil: 'Påmeldingen er endret av noen andre. Trykk «Hent på nytt».' };
  ark.getRange(g._rad, hode['Status']).setValue(ny); SpreadsheetApp.flush();
  const kurs = g.Kurs + (g['Første kursdag'] ? '\nFørste kursdag: ' + g['Første kursdag'] : '');
  if (d.varsle) epost_(g['E-post'], ny === 'Påmeldt' ? 'Du har fått plass på kurset' : ny === 'Avmeldt' ? 'Du er meldt av kurset' : 'Du står på venteliste', 'Hei ' + g.Navn + '!\n\n' + (ny === 'Påmeldt' ? 'Du har plass på:' : ny === 'Avmeldt' ? 'Du er meldt av:' : 'Du står på venteliste til:') + '\n\n' + kurs + '\n\nTa kontakt hvis noe ikke stemmer.');
  return { ok: true };
}

// ---------- Hjelpere ----------
function bookingfelt_(d) {
  const b = { dato: dato_(String(d.dato || '')), fra: parseInt(d.fra, 10), navn: kort_(d.navn, 80), mobil: kort_(d.mobil, 16), epost: kort_(d.epost, 120), personer: Math.min(20, Math.max(1, parseInt(d.personer, 10) || 1)) };
  if (!b.dato || !(b.fra >= 0 && b.fra < 24)) return { feil: 'Velg dato og klokkeslett.' };
  if (!b.navn) return { feil: 'Skriv inn et navn.' };
  if (b.epost && !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(b.epost)) return { feil: 'E-postadressen ser ikke riktig ut.' };
  return b;
}
function opptatt_(dato, h, unntatt) {
  if (bookinger_().some(b => b.rad !== unntatt && b.dato === dato && b.fra === h)) return 'booket';
  const r = les_('Kalender').filter(x => sperret_([x], dato, h))[0]; return r ? r['Tekst'] || 'sperret' : '';
}
function rader_(navn) {
  const v = ark_(navn).getDataRange().getValues(), h = v.shift().map(k => String(k).trim());
  return v.map((r, n) => { const o = { _rad: n + 2 }; h.forEach((k, i) => { if (k && k !== 'Opprettet') o[k] = tekst_(r[i]); }); return o; }).filter(o => Object.keys(o).some(k => k !== '_rad' && o[k] !== ''));
}
function naar_(dato, h) { return dato.split('-').reverse().join('.') + ' kl. ' + h + '–' + (h + 1); }
// Rene tall og datoer lagres som tall og dato. Alt annet som ligner tall, dato eller formel, holdes som tekst.
function celle_(s) { s = String(s); return /^(\d{1,9}|\d{4}-\d\d-\d\d)$/.test(s) && !/^0\d/.test(s) ? s : /^[=+\-@'\d.,]/.test(s) ? "'" + s : s; }
function avtrykkBytes_(s) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8); }
function avtrykk_(s) { return Utilities.base64EncodeWebSafe(avtrykkBytes_(s)); }
