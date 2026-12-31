{
const $ = i => document.getElementById(i), API = window.LYKKE_API || '', KOL = window.LYKKE_KOLONNER;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const p2 = n => String(n).padStart(2, '0'), iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const at = (s, h = 0) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, h); };
const fmt = (s, o) => at(s).toLocaleDateString('nb-NO', o), hr = h => p2(h) + '.00–' + p2(h + 1) + '.00', kr = n => n.toLocaleString('nb-NO') + ' kr';
const num = v => parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')) || 0;
// Tåler både 2027-01-12 og 12.01.2027
const dato = v => { v = String(v ?? '').trim(); let m = v.match(/^(\d{4})-(\d\d?)-(\d\d?)/); if (m) return m[1] + '-' + p2(m[2]) + '-' + p2(m[3]); m = v.match(/^(\d\d?)[./](\d\d?)[./](\d{4})/); return m ? m[3] + '-' + p2(m[2]) + '-' + p2(m[1]) : ''; };
const kl = (v, up) => { const m = String(v ?? '').match(/^(\d\d?)(?:[:.](\d\d))?/); return m ? +m[1] + (up && +m[2] ? 1 : 0) : NaN; };
const key = (d, h) => d + '_0_' + h, un = k => { const q = k.split('_'); return { d: q[0], h: +q[2] }; };
const avsnitt = t => String(t ?? '').split(/\n\s*\n/).filter(x => x.trim()).map(x => '<p>' + esc(x.trim()).replace(/\n/g, '<br>') + '</p>').join('');
const lenke = u => /^https:\/\//.test(String(u || '').trim()) ? esc(u.trim()) : '';
const driveId = u => (String(u || '').match(/(?:drive|docs)\.google\.com\/(?:file\/d\/|(?:open|uc|thumbnail)\?(?:[^#\s]*&)?id=)([\w-]+)/) || [])[1];
const bilde = u => { u = String(u || '').trim(); const d = driveId(u); return d ? 'https://lh3.googleusercontent.com/d/' + d + '=w1200' : /^bilder\/[\w.-]+$/.test(u) ? esc(u) : lenke(u); };
const bilder = t => String(t || '').split(/[\s,]+/).map(bilde).filter(Boolean);
const kursbilde = r => { const b = bilder(r.Bilde)[0]; return b ? `<div class="bi"><img src="${b}" alt="Bilde til ${esc(r.Kurs)}" loading="lazy"></div>` : ''; };
// Virker ikke bildet fra Google Disk, prøves Googles forhåndsvisning. Ellers fjernes det.
const bildefeil = i => { const d = (i.src.match(/googleusercontent\.com\/d\/([\w-]+)/) || [])[1]; if (d) i.src = 'https://drive.google.com/thumbnail?id=' + d + '&sz=w1200'; else (i.closest('.bi') && !i.nextElementSibling && !i.previousElementSibling ? i.parentElement : i).remove(); };
const NY = 'target="_blank" rel="noopener"', sosial = (u, n, t) => `<a class="so" href="${u}" ${NY}><i class="fa-brands fa-${n}" aria-hidden="true"></i>${t}</a>`;
const PER = [['Formiddag', 0, 12], ['Ettermiddag', 12, 17], ['Kveld', 17, 24]];
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

let C = structuredClone(window.LYKKE_INNHOLD), S = {};
let st = { view: 'm', date: iso(new Date()), cart: [], tab: 'Siste nytt', draft: null, dirty: false };
let booked = new Set(), mine = [], orders = [], admin = false, store = null, busy = false, month = '';
// Midlertidig: den gamle adressen vises som Irens. En annen adresse i regnearket gjelder som vanlig.
const innst = (n, d = '') => n == 'E-post' && (S[n] ?? '').trim() == 'lykkehundesenter@gmail.com' ? 'iren.seterbo@gmail.com' : S[n] ?? d;
const setInnhold = c => { for (const f in KOL) if (Array.isArray(c?.[f])) C[f] = c[f].filter(r => r && KOL[f].some(k => String(r[k] ?? '').trim())); };

// ---------- Kalenderregler ----------
const hours = () => { const a = num(innst('Åpner kl.', 8)), b = Math.min(24, num(innst('Stenger kl.', 22))); return Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i); };
const sperret = (d, h) => { for (const r of C.Kalender) { const s = dato(r.Dato), a = kl(r.Fra), b = kl(r.Til, 1); if (!s || !(h >= a && h < b)) continue; const n = Math.round((at(d) - at(s)) / 864e5); if (n >= 0 && n % 7 == 0 && n / 7 < Math.max(1, num(r['Antall uker']))) return r.Tekst || 'Opptatt'; } return ''; };
const tatt = (d, h) => booked.has(key(d, h)) ? 'Booket' : sperret(d, h);
const forbi = (d, h) => at(d, h) <= new Date();
const naar = k => { const x = un(k); return fmt(x.d, { weekday: 'short', day: 'numeric', month: 'short' }) + ' kl. ' + hr(x.h); };
const pris = () => num(innst('Pris per time per person', 80));

// ---------- Innhold ----------
const nyhet = maks => r => { const d = dato(r.Dato), l = lenke(r.Lenke), b = bilder(r.Bilde).slice(0, maks); return `<article>${d ? `<time datetime="${d}">${fmt(d, { day: 'numeric', month: 'long', year: 'numeric' })}</time>` : ''}<h3>${esc(r.Tittel)}</h3>${avsnitt(r.Tekst)}${l ? `<a href="${l}" ${NY}>Les mer</a>` : /^#[a-z-]+$/.test(r.Lenke) ? `<a href="${esc(r.Lenke)}">Les mer</a>` : ''}${b.length ? `<div class="bi${b.length > 1 ? ' fl' : ''}">${b.map(x => `<img src="${x}" alt="Bilde til nyheten: ${esc(r.Tittel)}" loading="lazy">`).join('')}</div>` : ''}</article>`; };
function innhold() {
  S = Object.fromEntries(C.Innstillinger.map(r => [String(r.Navn).trim(), String(r.Verdi ?? '')]));
  document.querySelectorAll('[data-s]').forEach(e => { e.textContent = innst(e.dataset.s); e.hidden = !e.textContent; });
  const ny = [...C['Siste nytt']].sort((a, b) => dato(b.Dato).localeCompare(dato(a.Dato)));
  $('l-ny').innerHTML = ny.map(nyhet(8)).join('') || '<p>Ingen nyheter ennå.</p>'; $('h-ny').innerHTML = ny.slice(0, 2).map(nyhet(1)).join('');
  const g = new Map(); C.Kurs.forEach(r => g.set(r.Gruppe, [...(g.get(r.Gruppe) || []), r]));
  $('l-ku').innerHTML = [...g].map(([n, l]) => `<div><h2>${esc(n)}</h2><ul class="crs">${l.map(r => `<li><h3>${esc(r.Kurs)}</h3>${avsnitt(r.Beskrivelse)}${kursbilde(r)}</li>`).join('')}</ul></div>`).join('');
  const nk = aapne(), sl = new Map(nk.map(k => [k.navn.toLowerCase(), k.slug]));
  $('l-nk').innerHTML = nk.map(k => `<a class="nk" href="#kurs-${k.slug}">${kursbilde(k.r)}<h3>${esc(k.navn)}</h3><p>${k.dager.length > 1 ? 'Starter ' + esc(smaa(k.dager[0])) : esc(k.dager[0] || 'Dato kommer')}</p><p>${[k.dager.length > 1 && k.dager.length + ' kursdager', k.pris].filter(Boolean).map(esc).join(' · ')}</p><span class="b">Les mer og meld deg på</span></a>`).join('');
  document.querySelectorAll('#l-ku h3').forEach(h => { const g = sl.get(h.textContent.trim().toLowerCase()); if (g) h.insertAdjacentHTML('afterend', `<a href="#kurs-${g}">Åpent for påmelding</a>`); });
  $('nkh').hidden = !nk.length;
  $('l-re').innerHTML = C.Regler.map(r => `<li><h3>${esc(r.Regel)}</h3><div>${avsnitt(r.Forklaring)}</div></li>`).join('');
  $('l-pr').innerHTML = C.Priser.map(r => `<li><div><h3>${esc(r.Tjeneste)}</h3><span class="small">${esc(r.Merknad)}</span></div><div>${r.Pris ? `<strong>${esc(/^[\d\s]+$/.test(r.Pris) ? kr(num(r.Pris)) : r.Pris)}</strong>` : ''}<span class="small">${esc(r.Enhet)}</span></div></li>`).join('');
  $('l-om').innerHTML = C['Om oss'].map(r => `<div class="pp"><div>${bilde(r.Bilde) ? `<img src="${bilde(r.Bilde)}" alt="Strektegning av ${esc(r.Navn)}">` : ''}<h2>${esc(r.Navn)}</h2>${r.Telefon ? `<a href="tel:${esc(r.Telefon.replace(/\s/g, ''))}">${esc(r.Telefon)}</a>` : ''}</div><div>${avsnitt(r.Tekst)}</div></div>`).join('');
  const e = innst('E-post'), fb = lenke(innst('Facebook')), ig = lenke(innst('Instagram'));
  $('l-ko').innerHTML = C['Om oss'].filter(r => r.Telefon).map(r => `<div><dt>${esc(r.Navn)}</dt><dd><a href="tel:${esc(r.Telefon.replace(/\s/g, ''))}">${esc(r.Telefon)}</a></dd></div>`).join('') + (e ? `<div><dt>E-post</dt><dd><a href="mailto:${esc(e)}">${esc(e)}</a></dd></div>` : '') + (innst('Adresse') ? `<div><dt>Adresse</dt><dd>${esc(innst('Adresse'))}</dd></div>` : '') + (innst('Org.nummer') ? `<div><dt>Org.nummer</dt><dd>${esc(innst('Org.nummer'))}</dd></div>` : '') + (fb ? `<div><dt>Facebook</dt><dd>${sosial(fb, 'facebook', 'Lykke Hundesenter på Facebook')}</dd></div>` : '') + (ig ? `<div><dt>Instagram</dt><dd>${sosial(ig, 'instagram', 'Lykke Hundesenter på Instagram')}</dd></div>` : '');
  $('org').textContent = innst('Org.nummer') && 'Org.nr. ' + innst('Org.nummer');
  $('pv-k').innerHTML = e ? `Send en e-post til <a href="mailto:${esc(e)}">${esc(e)}</a>.` : 'Ta <a href="#kontakt">kontakt med oss</a>.';
  $('ft').innerHTML = (e ? `<a href="mailto:${esc(e)}">${esc(e)}</a>` : '') + '<div class="ss">' + (fb ? sosial(fb, 'facebook', 'Facebook') : '') + (ig ? sosial(ig, 'instagram', 'Instagram') : '') + '</div>';
  // Kartet er satt til Rindalslina 2046. Ved ny adresse vises bare knappene til Google Maps, til STED i koden er endret.
  const ad = innst('Adresse'), q = encodeURIComponent(ad);
  document.querySelectorAll('.kart').forEach(e => e.hidden = !/Rindalslina 2046/i.test(ad));
  document.querySelectorAll('.finn').forEach(e => e.innerHTML = ad ? `<p>${esc(ad)}</p><p class="act"><a class="b go" href="https://www.google.com/maps/dir/?api=1&destination=${q}" ${NY}>Få veibeskrivelse</a><a class="b" href="https://www.google.com/maps/search/?api=1&query=${q}" ${NY}>Åpne i Google Maps</a></p>` : '');
}

// ---------- Kurs med påmelding ----------
const smaa = t => t.charAt(0).toLowerCase() + t.slice(1);
const aapne = () => { const sett = {}; return C['Neste kurs'].filter(r => String(r.Kurs || '').trim() && (!dato(r['Siste dag']) || dato(r['Siste dag']) >= iso(new Date()))).map(r => {
  const navn = r.Kurs.trim(); let slug = navn.toLowerCase().replace(/[æå]/g, 'a').replace(/ø/g, 'o').normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'kurs'; sett[slug] = (sett[slug] || 0) + 1; if (sett[slug] > 1) slug += '-' + sett[slug];
  return { r, navn, slug, dager: String(r.Kursdager || '').split('\n').map(x => x.trim()).filter(Boolean), pris: /^[\d\s]+$/.test(r.Pris || '') && r.Pris.trim() ? kr(num(r.Pris)) : r.Pris || '' };
}); };
// Lang tekst: tom linje gir nytt avsnitt, # foran gir overskrift, - foran gir punktliste, **ord** gir uthevet
const uth = x => esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const langtekst = t => String(t || '').split('\n').map(x => x.trim()).reduce((o, x) => { const l = o[o.length - 1], m = x.match(/^(#+|[-•*·](?=\s))\s*(.+)/), k = !x ? '' : !m ? 'p' : m[1][0] == '#' ? 'h' : 'l', v = m ? m[2] : x; if (k && l && l.k == k && k != 'h') l.v.push(v); else o.push({ k, v: [v] }); return o; }, []).map(({ k, v }) => k == 'p' ? '<p>' + v.map(uth).join('<br>') + '</p>' : k == 'h' ? '<h2>' + esc(v[0]) + '</h2>' : k == 'l' ? '<ul>' + v.map(x => '<li>' + uth(x) + '</li>').join('') + '</ul>' : '').join('');
let vistKurs = null, meldt = {};
const kursnokkel = k => k.navn + '|' + (k.dager[0] || '');
function kursside() {
  const k = aapne().find(x => 'kurs-' + x.slug == location.hash.slice(1)); if (!k) return;
  if (vistKurs != k.slug) { $('kmsg').textContent = ''; $('kf').hidden = false; } vistKurs = k.slug;
  const kort = C.Kurs.find(r => r.Kurs.trim().toLowerCase() == k.navn.toLowerCase())?.Beskrivelse, tlf = k.r['Påmelding'] || '', nr = /^[+\d\s]{8,}$/.test(tlf), maks = num((String(k.r.Plasser).match(/\d+/) || [])[0]), igjen = maks ? maks - (meldt[kursnokkel(k)] || 0) : 1;
  $('k-navn').textContent = k.navn;
  $('k-tekst').innerHTML = kursbilde(k.r) + (k.r.Kursbeskrivelse ? langtekst(k.r.Kursbeskrivelse) : avsnitt(kort) + '<p class="small">Fullstendig kursbeskrivelse kommer.</p>');
  $('k-fakta').innerHTML = `<div><dt>Kursdager</dt><dd>${k.dager.map(esc).join('<br>') || 'Kommer'}</dd></div><div><dt>Pris</dt><dd>${esc(k.pris || 'Kommer')}</dd></div>` + (k.r.Betaling ? `<div><dt>Betaling</dt><dd>${esc(k.r.Betaling)}</dd></div>` : '') + (k.r.Plasser ? `<div><dt>Plasser</dt><dd>${esc(k.r.Plasser)}${API ? igjen > 0 ? '<br>' + igjen + ' ledige' : '<br>Fullt, men du kan stå på venteliste' : ''}</dd></div>` : '');
  $('k-send').textContent = igjen > 0 ? 'Meld på' : 'Sett meg på venteliste';
  $('k-tlf').innerHTML = tlf ? (nr ? `Du kan også ringe <a href="tel:${esc(tlf.replace(/\s/g, ''))}">${esc(tlf)}</a> for å melde deg på.` : 'Påmelding også her: ' + esc(tlf)) : '';
}
$('k-ned').onclick = () => { $('k-meld').scrollIntoView({ behavior: 'smooth' }); $('k_n').focus({ preventScroll: true }); };
$('kf').onsubmit = async e => {
  e.preventDefault(); const k = aapne().find(x => x.slug == vistKurs); if (!k || !store) return; $('k-send').disabled = true; $('kmsg').textContent = 'Sender …';
  try {
    const s = await store.meldpaa({ kurs: k.navn, start: k.dager[0] || '', name: $('k_n').value.trim(), phone: $('k_t').value.trim(), email: $('k_e').value.trim(), dog: $('k_h').value.trim(), text: $('k_m').value.trim() });
    if (s.demo) $('kmsg').textContent = 'Dette er en prøveversjon, så påmeldingen ble ikke sendt. Ring ' + (k.r['Påmelding'] || 'oss') + ' for å melde deg på.';
    else { $('kf').reset(); $('kf').hidden = true; if (!s.venteliste) meldt[kursnokkel(k)] = (meldt[kursnokkel(k)] || 0) + 1; $('kmsg').textContent = s.venteliste ? 'Kurset er fullt. Du står nå på venteliste, og vi tar kontakt hvis det blir en ledig plass.' : 'Takk! Du er påmeldt ' + k.navn + '.'; }
  } catch (x) { $('kmsg').textContent = x.vis ? x.message : 'Påmeldingen gikk ikke gjennom. Prøv igjen, eller ring ' + (k.r['Påmelding'] || 'oss') + '.'; }
  $('k-send').disabled = false;
};

// ---------- Kart ----------
const STED = [63.102363, 9.411738], FASTE = [['oversikt', 0, 1025710, 9112195, 1069710, 9138595], ['middels', 13, 1042310, 9122155, 1053110, 9128635], ['naer', 15, 1046410, 9124615, 1049010, 9126175]];
function kart(s) {
  const el = $('p-' + s).querySelector('.kart'); if (!el || el.hidden || !window.L) return; if (el.kart) { el.kart.invalidateSize(); return; }
  const m = el.kart = L.map(el, { center: STED, zoom: 13, minZoom: 6, maxZoom: 17, scrollWheelZoom: false, zoomControl: false });
  L.control.zoom({ zoomInTitle: 'Zoom inn', zoomOutTitle: 'Zoom ut' }).addTo(m); m.attributionControl.setPrefix(false).addAttribution('© Kartverket'); m.on('click', () => m.scrollWheelZoom.enable());
  // Lagrede kartbilder brukes i Claude-demoen, og hvis Kartverkets karttjeneste er nede
  const faste = () => {
    const p = (x, y) => L.CRS.EPSG3857.unproject(L.point(x, y)), lag = FASTE.map(([n, z, a, b, c, d], i) => [z, L.imageOverlay('bilder/kart-' + n + '.png', L.latLngBounds(p(a, b), p(c, d)), { zIndex: i + 1 })]);
    const v = () => lag.forEach(([z, l]) => m.getZoom() >= z ? l.addTo(m) : l.remove()); m.setMinZoom(11).setMaxBounds(lag[0][1].getBounds()); m.on('zoomend', v); v();
  };
  if (window.claude) faste(); else { const t = L.tileLayer('https://cache.kartverket.no/v1/wmts/1.0.0/topo/default/webmercator/{z}/{y}/{x}.png', { maxZoom: 17 }).addTo(m); let ok = 0; t.on('tileload', () => ok = 1); t.on('tileerror', () => { if (!ok && m.hasLayer(t)) { t.remove(); faste(); } }); }
  L.marker(STED, { title: 'Lykke Hundesenter', alt: 'Lykke Hundesenter', icon: L.divIcon({ className: '', iconSize: [40, 52], iconAnchor: [20, 52], popupAnchor: [0, -46], html: '<svg viewBox="0 0 40 52" width="40" height="52"><path d="M20 51C8 34 2 28 2 19a18 18 0 0 1 36 0c0 9-6 15-18 32z" fill="#8e1b1f" stroke="#fff" stroke-width="2"/><circle cx="20" cy="19" r="7" fill="#fff"/></svg>' }) }).addTo(m).bindPopup('<b>Lykke Hundesenter</b><br>Rindalslina 2046');
}

// ---------- Kalender ----------
function kalender() {
  const m = st.view == 'm', D = at(st.date), T = iso(new Date()), hs = hours();
  $('vm').setAttribute('aria-pressed', m); $('vd').setAttribute('aria-pressed', !m);
  $('ttl').textContent = m ? fmt(st.date, { month: 'long', year: 'numeric' }) : fmt(st.date, { weekday: 'long', day: 'numeric', month: 'long' });
  const f = document.activeElement?.dataset?.k;
  if (m) {
    const y = D.getFullYear(), mo = D.getMonth(), lead = (new Date(y, mo, 1).getDay() + 6) % 7, n = new Date(y, mo + 1, 0).getDate(); let h = '<i></i>'.repeat(lead);
    for (let i = 1; i <= n; i++) {
      const d = iso(new Date(y, mo, i)), ps = PER.map(([nm, a, b]) => { const l = hs.filter(x => x >= a && x < b), t = l.filter(x => tatt(d, x)).length, p = l.length ? Math.round(t / l.length * 100) : -1; return [nm, p < 0 ? 'stengt' : l.length - t + ' av ' + l.length + ' ledige', p < 0 ? 'var(--line)' : `linear-gradient(90deg,var(--busy) ${p}%,var(--free) ${p}%)`]; });
      h += `<button data-k="${d}" class="${d < T ? 'past' : d == T ? 'now' : ''}" aria-label="${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}. ${ps.map(q => q[0] + ': ' + q[1]).join(', ')}"><b>${i}</b><span class="pb">${ps.map(q => `<u style="background:${q[2]}" title="${q[0]}: ${q[1]}"></u>`).join('')}</span></button>`;
    }
    $('cal').innerHTML = '<div class="wk">' + ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'].map(x => `<span>${x}</span>`).join('') + '</div><div class="mon">' + h + '<i></i>'.repeat((7 - (lead + n) % 7) % 7) + '</div><div class="leg"><span><u style="background:var(--free)"></u>Ledig</span><span><u style="background:linear-gradient(90deg,var(--busy) 50%,var(--free) 50%)"></u>Delvis opptatt</span><span><u style="background:var(--busy)"></u>Fullt</span></div><p class="small">Strekene viser formiddag, ettermiddag (fra 12) og kveld (fra 17). Trykk på en dag for å se timene.</p>';
  } else $('cal').innerHTML = '<div class="day">' + PER.map(([nm, a, b]) => { const l = hs.filter(x => x >= a && x < b); return l.length ? `<section><h3>${nm}</h3><div>` + l.map(h => { const k = key(st.date, h), t = tatt(st.date, h), g = forbi(st.date, h), s = st.cart.includes(k); return `<button class="slot ${t || g ? 'no' : s ? 'sel' : ''}" data-k="${k}" ${t || g ? 'disabled' : ''} aria-pressed="${s}"><span>${hr(h)}</span><small>${esc(t || (g ? 'Passert' : s ? 'Valgt' : 'Ledig'))}</small></button>`; }).join('') + '</div></section>' : ''; }).join('') + '</div>';
  if (f) $('cal').querySelector(`[data-k="${f}"]`)?.focus({ preventScroll: true });
  const led = []; if (month == iso(new Date()).slice(0, 7) || !store) for (let i = 0; i < 4 && led.length < 6; i++) { const d = new Date(); d.setDate(d.getDate() + i); for (const h of hs) if (led.length < 6 && iso(d).slice(0, 7) == (month || iso(d).slice(0, 7)) && !tatt(iso(d), h) && !forbi(iso(d), h)) led.push(key(iso(d), h)); }
  if (led.length || !$('h-led').innerHTML) $('h-led').innerHTML = led.map(k => `<button data-led="${k}">${esc(naar(k))}</button>`).join('') || '<p class="small">Se kalenderen for ledige timer.</p>';
  kurv();
}
function kurv() {
  put('lykke-kurv', st.cart); const c = st.cart.sort((a, b) => at(un(a).d, un(a).h) - at(un(b).d, un(b).h)), n = +$('pers').value, sum = c.length * n * pris();
  $('items').innerHTML = c.map(k => `<li><span>${esc(naar(k))}</span><button class="txt" data-rm="${k}">Fjern</button></li>`).join('') || '<li class="small">Velg en dag og trykk på ledige timer.</li>';
  $('total').textContent = kr(sum); $('book').disabled = !c.length || busy || !store?.kan;
  $('pill').hidden = !c.length || side() != 'booking'; $('pill').textContent = c.length + (c.length == 1 ? ' time' : ' timer') + ' valgt, ' + kr(sum);
  const l = mine.filter(o => o.slots.some(k => !forbi(un(k).d, un(k).h))), fr = num(innst('Avbestillingsfrist i timer', 24)) * 36e5;
  const rad = (o, a) => `<li><span>${o.slots.map(k => esc(naar(k))).join('<br>')}${a ? `<br><span class="small">${esc(o.name)}, ${esc(o.phone)}${o.email ? ', ' + esc(o.email) : ''}, ${esc(o.persons)} pers., ${kr(num(o.total))}</span>` : ''}</span>${a || o.slots.every(k => at(un(k).d, un(k).h) - Date.now() > fr) ? `<button class="txt" data-cx="${esc(o.ref)}" data-u="${esc(o.uid)}">Avbestill</button>` : '<span class="small">Fristen er ute</span>'}</li>`;
  $('mine').hidden = !l.length; $('my').innerHTML = l.map(o => rad(o)).join('');
  if (admin) $('all').innerHTML = orders.filter(o => o.slots.some(k => !forbi(un(k).d, un(k).h))).sort((a, b) => at(un(a.slots[0]).d, un(a.slots[0]).h) - at(un(b.slots[0]).d, un(b.slots[0]).h)).map(o => rad(o, 1)).join('') || '<li class="small">Ingen bestillinger ennå.</li>';
}

// ---------- Redigering ----------
const HINT = { 'Siste nytt': 'Nyeste dato vises øverst. De to nyeste vises også på forsiden. Bilde: lim inn lenken fra Google Disk, én per linje.', 'Neste kurs': 'Kurs som er åpne for påmelding. Skriv én kursdag per linje. I kursbeskrivelsen gir # foran en linje overskrift, og - foran gir punktliste. Kurset forsvinner fra siden dagen etter «Siste dag». Husk å sperre hallen under Kalender.', Kurs: 'Fast oversikt over alle kurs. Kurs med samme gruppe vises samlet.', Kalender: 'Sperrer hallen for booking, for eksempel til kurs. «Antall uker» gjentar samme ukedag og tid.', Priser: 'Vises på prislisten. Prisen som brukes i bookingen, endres under Innstillinger.', Regler: 'Vises nummerert i den rekkefølgen de står.', 'Om oss': 'Telefonnumrene vises også under Kontakt oss.', Innstillinger: 'Endre bare kolonnen «Verdi».' };
const LANG = ['Tekst', 'Beskrivelse', 'Forklaring', 'Verdi', 'Kursdager', 'Kursbeskrivelse', 'Bilde'];
function rediger() {
  if (!admin) return; if (!st.draft) { st.base = structuredClone(C); st.draft = structuredClone(C); if (API) for (const f in KOL) st.draft[f].forEach((r, i) => r._i = i); } const t = st.tab, inn = t == 'Innstillinger';
  $('tabs').innerHTML = Object.keys(KOL).map(k => `<button data-tab="${k}" aria-pressed="${k == t}">${k}</button>`).join(''); $('hint').textContent = HINT[t]; $('add').hidden = inn;
  $('rows').innerHTML = st.draft[t].map((r, i) => `<div class="row">${KOL[t].map(k => { const d = k == 'Dato' || k == 'Siste dag', l = LANG.includes(k) && t != 'Kalender', v = r[k] ?? '', a = `id="e${i}-${KOL[t].indexOf(k)}" data-i="${i}" data-c="${k}"`; if (inn && k == 'Navn') return `<label class="l">${esc(v)}</label>`; return `<label class="${l ? 'l' : /Tittel|Kurs|Tjeneste|Regel|Merknad|Lenke|Bilde/.test(k) || t == 'Kalender' && k == 'Tekst' ? 'm' : ''}">${inn ? '' : k}${l ? `<textarea ${a} aria-label="${esc(inn ? r.Navn : k)}" rows="${String(v).length > 200 ? 7 : String(v).length > 70 ? 3 : 1}">${esc(v)}</textarea>` : `<input ${a} ${d ? 'type="date"' : ''} value="${esc(d ? dato(v) : v)}">`}${API && k == 'Bilde' ? `<span class="act" style="margin-top:8px"><span class="b" style="position:relative">Last opp bilde<input type="file" accept="image/*" data-opp="${i}" aria-label="Last opp bilde" style="position:absolute;inset:0;opacity:0;cursor:pointer"></span></span>` : ''}</label>`; }).join('')}${inn ? '' : `<button class="txt" data-del="${i}">Slett raden</button>`}</div>`).join('');
}
$('rows').addEventListener('input', e => { const d = e.target.dataset; if (d.c) { st.draft[st.tab][d.i][d.c] = e.target.value; st.dirty = true; $('smsg').textContent = 'Ikke lagret ennå.'; } });
$('add').onclick = () => { const r = Object.fromEntries(KOL[st.tab].map(k => [k, ''])); if (st.tab == 'Siste nytt') r.Dato = iso(new Date()); st.draft[st.tab].unshift(r); st.dirty = true; rediger(); $('rows').querySelector('input,textarea')?.focus(); };
$('undo').onclick = async () => { if (API) { $('smsg').textContent = 'Henter …'; try { await store.friskt(); } catch { $('smsg').textContent = 'Får ikke hentet innholdet. Prøv igjen.'; return; } } st.draft = null; st.dirty = false; $('smsg').textContent = ''; rediger(); };
$('sv').onclick = async () => { if (!st.draft) return; $('sv').disabled = $('rows').inert = true; $('smsg').textContent = 'Lagrer …'; try { await store.lagre(st.draft); if (!API) setInnhold(st.draft); st.draft = null; st.dirty = false; alt(); if (side() == 'rediger') rediger(); $('smsg').textContent = 'Lagret. Siden er oppdatert.'; } catch (x) { $('smsg').textContent = x.vis ? x.message : 'Ble ikke lagret. Prøv igjen.'; if (x.utlogget) loggUt(x.message); } $('sv').disabled = $('rows').inert = false; };
$('xl').onchange = async e => {
  const f = e.target.files[0]; if (!f) return; $('smsg').textContent = 'Leser regnearket …';
  try {
    if (!window.XLSX) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
    const w = XLSX.read(await f.arrayBuffer()), d = structuredClone(C); let n = 0;
    for (const t in KOL) if (w.Sheets[t]) { n++; for (const a in w.Sheets[t]) { const c = w.Sheets[t][a]; if (c?.t == 'n' && c.v > 40000 && /^(Dato|Siste dag)$/.test(w.Sheets[t][a.replace(/\d+/, '1')]?.v)) { const q = XLSX.SSF.parse_date_code(c.v); c.w = q.y + '-' + p2(q.m) + '-' + p2(q.d); } } d[t] = XLSX.utils.sheet_to_json(w.Sheets[t], { raw: false, defval: '' }).map(r => Object.fromEntries(KOL[t].map(k => [k, String(r[k] ?? '').trim()]))).filter(r => Object.values(r).some(Boolean)); }
    if (!n) throw 0; st.draft = d; st.dirty = true; rediger(); $('smsg').textContent = n + ' faner er hentet inn. Se over og trykk «Lagre».';
  } catch { $('smsg').textContent = 'Fant ingen kjente faner i filen. Bruk malen for regnearket.'; } e.target.value = '';
};

// ---------- Lagring: regneark, Claude-demo eller bare i minnet ----------
const kall = async b => { const r = await fetch(API, { method: 'POST', body: JSON.stringify(b) }), j = await r.json(); if (j.feil) throw Object.assign(new Error(j.feil), { vis: 1, utlogget: j.utlogget }); return j; };
function regneark() {
  mine = get('lykke-mine') || [];
  const hent = async m => { const r = await fetch(API + '?m=' + m); const j = await r.json(); if (j.feil) throw 0; return j; };
  return { kan: true, async friskt() { const j = await hent(month); setInnhold(j.innhold); put('lykke-innhold', C); booked = new Set(j.opptatt); meldt = j.meldt || {}; alt(); },
    async lagre(d) { const ren = (f, r) => Object.fromEntries(KOL[f].map(k => [k, r[k] ?? ''])); for (const f in KOL) { const ny = d[f].map(r => ren(f, r)), g = st.base[f].map(r => ren(f, r)); if (JSON.stringify(ny) == JSON.stringify(g)) continue; await akall('adminlagre', { fane: f, kolonner: KOL[f], forrige: g, rader: d[f].map((r, i) => ({ ...ny[i], ...(r._i != null && { _i: r._i }) })) }); st.base[f] = structuredClone(ny); d[f].forEach((r, i) => r._i = i); } await this.friskt().catch(() => setInnhold(d)); },
    async maaned(m) { const j = await hent(m); if (m != month) return; setInnhold(j.innhold); put('lykke-innhold', C); booked = new Set(j.opptatt); meldt = j.meldt || {}; alt(); },
    async meldpaa(o) { return kall({ handling: 'meldpaa', ...o }); },
    async book(o) { const j = await kall({ handling: 'book', ...o }); if (j.opptatt?.length) return j.opptatt; o.ref = j.ref; o.slots.forEach(k => booked.add(k)); mine.push(o); put('lykke-mine', mine); return []; },
    async avbestill(o) { await kall({ handling: 'avbestill', ref: o.ref }); o.slots.forEach(k => booked.delete(k)); mine = mine.filter(x => x.ref != o.ref); put('lykke-mine', mine); } };
}
function minne() {
  return { kan: true, async maaned() {}, async meldpaa() { return { demo: 1 }; }, async book(o) { o.ref = 'r' + Date.now(); o.slots.forEach(k => booked.add(k)); mine.push(o); orders = mine; return []; }, async avbestill(o) { o.slots.forEach(k => booked.delete(k)); orders = mine = mine.filter(x => x != o); }, async lagre() {} };
}
function claudeDb(db, uid, kan) {
  const tab = Math.random().toString(36).slice(2), free = async (k, ref) => { const r = db.doc('slots/' + k), s = await r.get(); if (s.exists && s.data().ref == ref) await r.delete(); }; let off;
  const flat = (items, u) => Object.values(items || {}).filter(o => o && Array.isArray(o.slots) && o.slots.length && o.status != 'avbestilt').map(o => ({ ...o, uid: u }));
  const lost = () => note('Siden har mistet kontakten med lagringen. Last den på nytt.');
  db.doc('content/main').onSnapshot(s => { if (s.exists) { setInnhold(s.data()); alt(); if (!st.dirty) { st.draft = null; if (side() == 'rediger') rediger(); } } }, lost);
  db.doc('orders/' + uid).onSnapshot(s => { mine = flat(s.data()?.items, uid); kurv(); }, () => {});
  if (admin) db.collection('orders').onSnapshot(s => { orders = s.docs.flatMap(d => flat(d.data()?.items, d.id)); const p = s.docs.flatMap(d => Object.values(d.data()?.signups || {})); $('pam').innerHTML = p.map(o => `<li><span><b>${esc(o.kurs)}</b><br>${esc([o.name, o.phone, o.email, o.dog, o.text].filter(Boolean).join(', '))}</span></li>`).join('') || '<li class="small">Ingen påmeldinger ennå.</li>'; kurv(); }, () => {});
  return { kan,
    async maaned(m) { off?.(); off = db.collection('slots').where('date', '>=', m + '-01').where('date', '<=', m + '-31').onSnapshot(s => { booked = new Set(s.docs.filter(d => d.data()?.ref).map(d => d.id)); if (!busy) st.cart = st.cart.filter(k => !booked.has(k)); kalender(); }, lost); },
    async book(o) {
      const ref = Date.now().toString(36) + tab.slice(0, 4), got = [], tapt = [];
      try {
        for (const k of o.slots) { const r = db.doc('slots/' + k), a = await r.acquire({ holder: tab, ttlMs: 8000 }), s = a.acquired && await r.get(); if (!a.acquired || s.exists && s.data().ref) tapt.push(k); else { await r.set({ date: un(k).d, ref }); got.push(k); } }
        if (tapt.length) { for (const k of got) await free(k, ref); return tapt; }
        const d = db.doc('orders/' + uid), v = { ...o, ref, status: 'ny', created: new Date().toISOString() }; (await d.get()).exists ? await d.update({ items: { [ref]: v } }) : await d.set({ items: { [ref]: v } }); return [];
      } catch (e) { for (const k of got) await free(k, ref).catch(() => {}); throw e; }
    },
    async avbestill(o) { for (const k of o.slots) await free(k, o.ref); await db.doc('orders/' + o.uid).update({ items: { [o.ref]: { status: 'avbestilt' } } }); },
    async meldpaa(o) { const d = db.doc('orders/' + uid), v = { signups: { [Date.now().toString(36) + tab.slice(0, 4)]: { ...o, created: new Date().toISOString() } } }; (await d.get()).exists ? await d.update(v) : await d.set(v); return {}; },
    async lagre(c) { await db.doc('content/main').set(structuredClone(c)); } };
}

// ---------- Hunden logrer med ujevne mellomrom ----------
const tilf = (a, b) => a + Math.random() * (b - a);
function logre() {
  if (!document.hidden && side() == 'hjem' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const n = Math.round(tilf(2, 6)), v = tilf(9, 15), k = [0]; for (let i = 0; i < n; i++) k.push(-v * tilf(.75, 1), v * tilf(.75, 1)); k.push(0);
    $('hale').animate(k.map(g => ({ transform: `rotate(${g}deg)`, easing: 'ease-in-out' })), { duration: k.length * tilf(120, 170) });
  }
  setTimeout(logre, tilf(2500, 8000));
}
setTimeout(logre, 1200);

// ---------- Hendelser ----------
const note = t => { $('note').firstElementChild.textContent = t; $('note').hidden = !t; };
const hentMnd = () => { const m = st.date.slice(0, 7); if (!store || m == month) return; month = m; booked = new Set(store.behold ? booked : []); store.maaned(m).catch(() => { month = ''; note('Får ikke hentet kalenderen akkurat nå. Ledige timer kan være feil.'); }); };
const alt = () => { innhold(); st.cart = st.cart.filter(k => !forbi(un(k).d, un(k).h) && (busy || !tatt(un(k).d, un(k).h))); kalender(); if (side() == 'kursinfo') kursside(); };
const side = () => { const h = location.hash.slice(1) || 'hjem'; if (h.startsWith('kurs-')) return aapne().some(k => 'kurs-' + k.slug == h) ? 'kursinfo' : 'kurs'; if (API && h == 'rediger' && !admin) return 'admin'; return $('p-' + h) && (h != 'rediger' || admin) && (h != 'admin' || API) ? h : 'hjem'; };
function vis(topp) { const s = side(); document.querySelectorAll('.page').forEach(p => p.hidden = p.id != 'p-' + s); document.querySelectorAll('nav a').forEach(a => a.hash == '#' + (s == 'kursinfo' ? 'kurs' : s) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); $('nav').classList.remove('open'); $('mb').setAttribute('aria-expanded', false); if (s == 'rediger') rediger(); if (s == 'admin') adminside(); if (s == 'kursinfo') kursside(); kart(s); kurv(); if (topp) scrollTo(0, 0); }
addEventListener('hashchange', () => vis(1));
addEventListener('error', e => { if (e.target.matches?.('.bi img')) bildefeil(e.target); }, true);
$('mb').onclick = () => $('mb').setAttribute('aria-expanded', $('nav').classList.toggle('open'));
$('nav').onclick = e => { if (e.target.hash == location.hash) vis(1); };
const flytt = n => { const d = at(st.date); if (st.view == 'm') { d.setDate(1); d.setMonth(d.getMonth() + n); } else d.setDate(d.getDate() + n); st.date = iso(d); hentMnd(); kalender(); };
$('prev').onclick = () => flytt(-1); $('next').onclick = () => flytt(1); $('today').onclick = () => { st.date = iso(new Date()); hentMnd(); kalender(); };
$('vm').onclick = () => { st.view = 'm'; kalender(); }; $('vd').onclick = () => { st.view = 'd'; kalender(); };
$('pers').onchange = kurv; $('pill').onclick = () => document.querySelector('aside').scrollIntoView({ behavior: 'smooth' });
$('f').onsubmit = async e => {
  e.preventDefault(); if (busy || !st.cart.length) return; const n = +$('pers').value, vil = st.cart.filter(k => !forbi(un(k).d, un(k).h)); if (vil.length != st.cart.length) { st.cart = vil; kurv(); $('msg').textContent = 'En time hadde passert og er fjernet. Se over og prøv igjen.'; return; }
  busy = true; kurv(); $('msg').textContent = 'Reserverer …';
  try {
    const tapt = await store.book({ slots: vil, name: $('nm').value.trim(), phone: $('tl').value.trim(), email: $('ep').value.trim(), persons: n, total: vil.length * n * pris() });
    if (tapt.length) { tapt.forEach(k => booked.add(k)); st.cart = vil.filter(k => !tapt.includes(k)); $('msg').textContent = 'Opptatt: ' + tapt.map(naar).join(' og ') + '. Ingenting er reservert. Velg en ny time.'; }
    else { st.cart = []; $('f').reset(); $('msg').textContent = 'Reservert: ' + vil.map(naar).join(' og ') + '. Velkommen!'; }
  } catch (x) { $('msg').textContent = x.vis ? x.message : 'Reservasjonen gikk ikke gjennom. Prøv igjen.'; }
  busy = false; kalender();
};
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.rm) { st.cart = st.cart.filter(k => k != d.rm); kalender(); }
  else if (d.led) { st.date = un(d.led).d; st.view = 'd'; if (!st.cart.includes(d.led)) st.cart.push(d.led); location.hash = 'booking'; hentMnd(); kalender(); }
  else if (d.tab) { st.tab = d.tab; rediger(); }
  else if (d.del) { st.draft[st.tab].splice(+d.del, 1); st.dirty = true; $('smsg').textContent = 'Raden er fjernet. Trykk «Lagre» for å bekrefte.'; rediger(); }
  else if (d.cx) { if (!d.ok) { d.ok = 1; b.textContent = 'Trykk igjen for å avbestille'; return; } b.disabled = true; const o = [...mine, ...orders].find(x => x.ref == d.cx); try { await store.avbestill(o); kalender(); } catch (x) { b.disabled = false; b.textContent = x.vis ? x.message : 'Gikk ikke. Prøv igjen'; } }
  else if (b.parentElement?.className == 'mon') { st.date = d.k; st.view = 'd'; kalender(); }
  else if (b.classList.contains('slot')) { st.cart = st.cart.includes(d.k) ? st.cart.filter(q => q != d.k) : [...st.cart, d.k]; $('msg').textContent = ''; kalender(); }
});

// ---------- Administrasjon (bare når regnearket er koblet til) ----------
let nokkel = ''; try { nokkel = sessionStorage.getItem('lykke-admin') || ''; } catch {}
const akall = (h, o) => kall({ handling: h, nokkel, ...o }), amsg = t => $('a-msg').textContent = t || '';
let A = null, afane = 'Bookinger', aapen = null;
const settNokkel = n => { nokkel = n; admin = !!n; try { n ? sessionStorage.setItem('lykke-admin', n) : sessionStorage.removeItem('lykke-admin'); } catch {} $('edl').hidden = !admin; };
function loggUt(t) { settNokkel(''); A = aapen = null; st.draft = null; st.dirty = false; $('rows').innerHTML = $('a-liste').innerHTML = $('a-skjema').innerHTML = ''; amsg(''); if (location.hash != '#admin') location.hash = 'admin'; else vis(); $('a-feil').textContent = t || ''; }
const prov = async (b, f, ok) => { b && (b.disabled = true); amsg('Lagrer …'); try { await f(); aapen = null; amsg(''); await ahent(); amsg(ok); setTimeout(() => $('a-msg').textContent == ok && amsg(''), 5000); } catch (x) { if (x.utlogget) loggUt(x.message); else amsg(x.vis ? x.message : 'Gikk ikke. Prøv igjen.'); } b && (b.disabled = false); };
async function ahent() { A = await akall('adminhent'); tegnAdmin(); store.friskt().catch(() => {}); }
function adminside() {
  $('a-inn').hidden = admin; $('a-hoved').hidden = !admin; if (!admin) return;
  if (!A) { $('a-liste').innerHTML = '<p>Henter …</p>'; ahent().catch(x => x.utlogget ? loggUt(x.message) : $('a-liste').innerHTML = '<p>Får ikke hentet bookingene. Trykk «Hent på nytt».</p>'); }
}
const varsle = '<label class="chk"><input type="checkbox" name="varsle"><span>Send e-post til kunden om dette</span></label>';
const bskjema = r => `<form class="adm-form" data-sk="${r ? r._rad : 'ny'}"><h3>${r ? 'Endre booking' : 'Ny booking'}</h3><label>Dato<input type="date" name="dato" required value="${esc(r ? r.Dato : iso(new Date()))}"></label><label>Klokkeslett<select name="fra">${Array.from({ length: 24 }, (_, h) => h).filter(h => hours().includes(h) || r && r.Fra == h).map(h => `<option value="${h}" ${r ? r.Fra == h ? 'selected' : '' : h == 18 ? 'selected' : ''}>${hr(h)}</option>`).join('')}</select></label>${r ? '' : '<label>Antall timer<input type="number" name="antall" min="1" max="14" value="1"></label>'}<label>Personer<input type="number" name="personer" min="1" max="20" value="${esc(r?.Personer || 1)}"></label><label>Navn<input name="navn" required maxlength="80" value="${esc(r?.Navn)}"></label><label>Mobil<input name="mobil" type="tel" maxlength="16" value="${esc(r?.Mobil)}"></label><label>E-post<input name="epost" type="email" maxlength="120" value="${esc(r?.['E-post'])}"></label>${varsle}<div class="act"><button class="go">Lagre</button>${r ? '<button type="button" data-avlys>Avlys timen</button>' : ''}<button type="button" data-lukk>Lukk</button></div></form>`;
function tegnAdmin() {
  const idag = iso(new Date()), komm = A.bookinger.filter(r => r.Dato >= idag), venter = A.pameldinger.filter(r => r.Status == 'Venteliste').length;
  $('a-tabs').innerHTML = [['Bookinger', komm.length], ['Påmeldinger', A.pameldinger.filter(r => r.Status == 'Påmeldt').length], ['Tidligere', 0]].map(([n, a]) => `<button data-af="${n}" aria-pressed="${n == afane}">${n == 'Tidligere' ? 'Siste 31 dager' : n + ' (' + a + ')'}</button>`).join('');
  $('a-skjema').innerHTML = aapen == 'ny' ? bskjema() : '';
  if (afane == 'Påmeldinger') {
    const g = new Map(); A.pameldinger.forEach(r => { const k = r.Kurs + '|' + r['Første kursdag']; g.set(k, [...(g.get(k) || []), r]); });
    $('a-liste').innerHTML = (venter ? `<p>${venter} på venteliste.</p>` : '') + '<label class="chk" style="margin-bottom:8px"><input type="checkbox" id="a-pv"><span>Send e-post til deltakeren når jeg endrer status</span></label>' + [...g].reverse().map(([k, l]) => `<section class="dagen"><h3>${esc(l[0].Kurs)}</h3><p class="small">${esc(l[0]['Første kursdag'])}. ${l.filter(r => r.Status == 'Påmeldt').length} påmeldt</p><ul class="li">${l.map(r => `<li><span><b>${esc(r.Navn)}</b><br><span class="small">${[r.Mobil, r['E-post'], r.Hund, r.Melding].filter(Boolean).map(esc).join('<br>')}</span></span><select data-pm="${r._rad}" aria-label="Status for ${esc(r.Navn)}">${['Påmeldt', 'Venteliste', 'Avmeldt'].map(s => `<option ${s == r.Status ? 'selected' : ''}>${s}</option>`).join('')}</select></li>`).join('')}</ul></section>`).join('') || '<p>Ingen påmeldinger ennå.</p>'; return;
  }
  const g = new Map(), l = afane == 'Tidligere' ? A.bookinger.filter(r => r.Dato < idag) : komm; l.sort((a, b) => (a.Dato + p2(a.Fra)).localeCompare(b.Dato + p2(b.Fra))); if (afane == 'Tidligere') l.reverse(); l.forEach(r => g.set(r.Dato, [...(g.get(r.Dato) || []), r]));
  $('a-liste').innerHTML = [...g].map(([d, l]) => `<section class="dagen"><h3>${esc(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }))}</h3><ul class="li">${l.map(r => aapen == r._rad ? `<li>${bskjema(r)}</li>` : `<li><span><b>${hr(r.Fra)}</b> ${esc(r.Navn)}<br><span class="small">${[r.Mobil, r['E-post'], r.Personer && r.Personer + ' pers.', r.Sum && kr(num(r.Sum))].filter(Boolean).map(esc).join(', ')}</span></span><button data-ab="${r._rad}">Endre</button></li>`).join('')}</ul></section>`).join('') || `<p>${afane == 'Tidligere' ? 'Ingen bookinger de siste 31 dagene.' : 'Ingen kommende bookinger.'}</p>`;
}
$('a-inn').onsubmit = async e => {
  e.preventDefault(); $('a-logg').disabled = true; $('a-feil').textContent = 'Logger inn …';
  try { const j = await kall({ handling: 'admininn', kode: $('a-kode').value }); settNokkel(j.nokkel); $('a-kode').value = ''; $('a-feil').textContent = ''; adminside(); }
  catch (x) { $('a-feil').textContent = x.message == 'Ukjent handling.' ? 'Innlogging er ikke slått på i regnearket ennå. Se bruksanvisningen.' : x.vis ? x.message : 'Får ikke kontakt. Prøv igjen.'; }
  $('a-logg').disabled = false;
};
$('a-ut').onclick = () => { akall('adminut').catch(() => {}); loggUt('Du er logget ut.'); };
$('a-hent').onclick = e => prov(e.target, async () => {}, 'Oppdatert.');
$('a-ny').onclick = () => { if (!A) return; aapen = 'ny'; tegnAdmin(); $('a-skjema').querySelector('input').focus(); };
$('a-steng').onclick = () => { st.tab = 'Kalender'; location.hash = 'rediger'; rediger(); $('add').click(); const r = st.draft.Kalender[0]; Object.assign(r, { Dato: iso(new Date()), Fra: String(hours()[0] ?? 8), Til: String((hours().at(-1) ?? 21) + 1), Tekst: 'Stengt', 'Antall uker': '1' }); rediger(); };
$('p-admin').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, f = b.closest('form');
  if (d.af) { afane = d.af; aapen = null; tegnAdmin(); } else if (d.ab) { aapen = +d.ab; tegnAdmin(); $('a-liste').querySelector('form input')?.focus(); } else if ('lukk' in d) { aapen = null; tegnAdmin(); amsg(''); }
  else if ('avlys' in d) { if (!d.ok) { d.ok = 1; b.textContent = 'Trykk igjen for å avlyse'; return; } const r = A.bookinger.find(x => x._rad == f.dataset.sk); prov(b, () => akall('adminendre', { rad: r._rad, var: { Ref: r.Ref, Dato: r.Dato, Fra: r.Fra }, avlys: true, varsle: f.varsle.checked }), 'Timen er avlyst.'); }
});
$('p-admin').addEventListener('submit', e => {
  const f = e.target; if (!f.dataset.sk) return; e.preventDefault(); const o = Object.fromEntries(new FormData(f)); o.varsle = f.varsle.checked;
  if (o.varsle && !o.epost) return amsg('Skriv inn e-postadressen til kunden, eller ta bort haken for e-post.');
  const r = A.bookinger.find(x => x._rad == f.dataset.sk); prov(f.querySelector('.go'), () => r ? akall('adminendre', { ...o, rad: r._rad, var: { Ref: r.Ref, Dato: r.Dato, Fra: r.Fra } }) : akall('adminny', o), r ? 'Bookingen er endret.' : 'Bookingen er lagt inn.');
});
$('p-admin').addEventListener('change', e => { const d = e.target.dataset; if (!d.pm) return; const r = A.pameldinger.find(x => x._rad == d.pm); prov(e.target, () => akall('adminpamelding', { rad: r._rad, ref: r.Ref, navn: r.Navn, status: e.target.value, varsle: $('a-pv').checked }), r.Navn + ' er satt til ' + e.target.value + '.').then(() => A && $('a-msg').textContent.startsWith(r.Navn) || A && tegnAdmin()); });
// Bilder gjøres mindre her før de lastes opp til Google Disk
async function minsk(f) { const b = await createImageBitmap(f, { imageOrientation: 'from-image' }), s = Math.min(1, 1600 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * s); c.height = Math.round(b.height * s); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .85).split(',')[1]; }
$('rows').addEventListener('change', async e => {
  const i = e.target.dataset.opp, f = e.target.files?.[0]; if (i == null || !f) return; const t = st.tab, r = st.draft[t][i]; $('smsg').textContent = 'Laster opp bildet …'; let b;
  try { b = await minsk(f); } catch { $('smsg').textContent = 'Kan ikke lese bildet. Bruk JPG eller PNG.'; return; }
  try { const { lenke } = await akall('adminbilde', { bilde: b, navn: r.Tittel || r.Kurs || r.Navn }); r.Bilde = t == 'Siste nytt' && r.Bilde ? r.Bilde + '\n' + lenke : lenke; st.dirty = true; if (st.tab == t) rediger(); $('smsg').textContent = 'Bildet er lastet opp. Trykk «Lagre» for å vise det på siden.'; }
  catch (x) { if (x.utlogget) loggUt(x.message); else $('smsg').textContent = x.vis ? x.message : 'Bildet ble ikke lastet opp. Prøv igjen.'; }
});
addEventListener('beforeunload', e => { if (API && st.dirty) e.preventDefault(); });

async function koble() {
  if (API) { const c = get('lykke-innhold'); if (c) setInnhold(c); admin = !!nokkel; $('edl').textContent = 'Admin'; $('edl').hash = '#admin'; $('edl').hidden = !admin; $('f-adm').hidden = $('r-til').hidden = false; $('r-xl').hidden = $('r-best').hidden = true; $('undo').textContent = 'Hent på nytt'; store = regneark(); alt(); vis(); hentMnd(); return; }
  alt(); vis(); let db, user;
  if (window.claude?.use) try { [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); } catch {}
  const uid = await user?.id();
  if (db && uid) { admin = await user.canEdit().catch(() => false); const kan = await user.can('data.write').catch(() => null) !== false; store = claudeDb(db, uid, kan); if (!kan) note('Du kan se siden, men ikke reservere timer i demoen.'); }
  else { store = minne(); store.behold = true; admin = !window.claude?.use; note('Demo: bestillinger og endringer lagres ikke her.'); }
  $('edl').hidden = !admin; hentMnd(); alt(); vis();
}
const FELT = ['nm', 'tl', 'ep', 'pers', 'k_n', 'k_t', 'k_e', 'k_h', 'k_m'];
const start = d => { st.cart = get('lykke-kurv') || []; if (d?.st) { st = d.st; FELT.forEach(i => $(i).value = d.f[i] ?? $(i).value); } koble(); };
window.claude?.hot?.snapshot?.(() => ({ st, f: Object.fromEntries(FELT.map(i => [i, $(i).value])) }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
