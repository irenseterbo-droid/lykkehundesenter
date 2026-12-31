/**
 * Lykke Hundesenter – knapp for bilder i regnearket.
 * Gir menyen «Nettside» i regnearket, med «Legg til bilde» og «Lag ny innloggingskode».
 */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Nettside').addItem('Legg til bilde', 'visBildevindu').addSeparator().addItem('Lag ny innloggingskode', 'lagKode').addToUi();
}

function visBildevindu() {
  const ui = SpreadsheetApp.getUi(), ark = SpreadsheetApp.getActiveSheet(), rad = ark.getActiveRange() ? ark.getActiveRange().getRow() : 1;
  const hode = bildeHode_(ark);
  if (hode.indexOf('Bilde') < 0) return ui.alert('Gå til fanen Siste nytt, Neste kurs, Kurs eller Om oss først.');
  const tittel = rad > 1 ? bildeTittel_(ark, hode, rad) : '';
  if (!tittel) return ui.alert('Klikk først på raden som skal ha bildet. Raden må ha en tittel eller et navn.');
  const data = JSON.stringify({ ark: ark.getName(), rad: rad, tittel: tittel }).replace(/</g, '\\u003c');
  ui.showModalDialog(HtmlService.createHtmlOutput(BILDEVINDU.replace('/*DATA*/null', () => data)).setWidth(440).setHeight(430), 'Legg til bilde');
}

function lagreBilde(d) {
  const ark = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(String(d.ark)), hode = ark ? bildeHode_(ark) : [], kol = hode.indexOf('Bilde') + 1, rad = Number(d.rad);
  if (!kol || !(rad > 1)) throw new Error('Fant ikke raden.');
  if (bildeTittel_(ark, hode, rad) !== d.tittel) throw new Error('Raden er flyttet. Lukk vinduet og prøv igjen.');
  const lenke = lagreFil_(d.bilde, d.tittel), celle = ark.getRange(rad, kol), gammel = String(celle.getValue()).trim();
  celle.setValue(d.ark === 'Siste nytt' && gammel ? gammel + '\n' + lenke : lenke); // nyheter kan ha flere bilder
  return true;
}

function lagreFil_(data, tittel) {
  if (!data || String(data).length > 8e6) throw new Error('Bildet mangler eller er for stort.');
  const navn = String(tittel).replace(/[^\wæøåÆØÅ -]/g, '').slice(0, 60) + ' ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HHmmss') + '.jpg';
  const fil = bildeMappe_().createFile(Utilities.newBlob(Utilities.base64Decode(String(data)), 'image/jpeg', navn));
  fil.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return 'https://drive.google.com/file/d/' + fil.getId() + '/view';
}
function bildeHode_(ark) { return ark.getRange(1, 1, 1, Math.max(1, ark.getLastColumn())).getValues()[0].map(k => String(k).trim()); }
function bildeTittel_(ark, hode, rad) {
  const i = ['Tittel', 'Kurs', 'Navn'].map(k => hode.indexOf(k)).filter(n => n >= 0)[0];
  return i === undefined ? '' : String(ark.getRange(rad, i + 1).getValue()).trim();
}
function bildeMappe_() {
  const p = PropertiesService.getScriptProperties(), id = p.getProperty('bildemappe');
  if (id) try { const m = DriveApp.getFolderById(id); if (!m.isTrashed()) return m; } catch (x) {}
  const ny = DriveApp.createFolder('Bilder til nettsiden'); p.setProperty('bildemappe', ny.getId()); return ny;
}

const BILDEVINDU = `<!DOCTYPE html><html lang="nb"><head><base target="_top"><meta charset="utf-8"><style>
body{font:15px/1.5 Arial,sans-serif;color:#12301f;margin:4px}#h{height:190px;border:2px dashed #7c9468;border-radius:8px;display:flex;align-items:center;justify-content:center;text-align:center;cursor:pointer;overflow:hidden;background:#f5efe4;margin:10px 0}
#h.o{background:#e3ead8}#h img{max-width:100%;max-height:100%}button{font:700 15px Arial;background:#8e1b1f;color:#fff;border:0;border-radius:6px;padding:11px 20px;cursor:pointer}button:disabled{opacity:.45;cursor:default}#m{min-height:22px;margin:10px 0}small{color:#4f5f54}
</style></head><body><div>Bildet legges på: <b id="t"></b></div><label id="h" tabindex="0"><span id="p">Klikk for å velge et bilde,<br>eller dra det hit</span></label><input type="file" id="f" accept="image/*" hidden>
<button id="b" disabled>Legg til</button><div id="m" role="status"></div><small>Bildet blir synlig for alle på nettsiden. Spør først hvis noen er lette å kjenne igjen.</small><script>
const D = /*DATA*/null, $ = i => document.getElementById(i); let ut = ''; $('t').textContent = D.tittel;
$('h').onclick = () => $('f').click(); $('h').onkeydown = e => { if (e.key == 'Enter') $('f').click(); };
$('f').onchange = () => les($('f').files[0]);
['dragover', 'dragleave', 'drop'].forEach(n => document.addEventListener(n, e => { e.preventDefault(); $('h').className = n == 'dragover' ? 'o' : ''; if (n == 'drop') les(e.dataTransfer.files[0]); }));
async function les(f) {
  if (!f) return; ut = ''; $('b').disabled = true; $('m').textContent = 'Klargjør bildet …';
  try {
    const b = await createImageBitmap(f, { imageOrientation: 'from-image' }), s = Math.min(1, 1600 / Math.max(b.width, b.height)), c = document.createElement('canvas');
    c.width = Math.round(b.width * s); c.height = Math.round(b.height * s); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
    const u = c.toDataURL('image/jpeg', .85), i = new Image(); i.src = u; i.alt = 'Valgt bilde'; $('h').replaceChildren(i); ut = u.split(',')[1]; $('b').disabled = false; $('m').textContent = '';
  } catch (e) { $('m').textContent = 'Kan ikke lese denne filen. Bruk et JPG- eller PNG-bilde.'; }
}
$('b').onclick = () => {
  $('b').disabled = true; $('m').textContent = 'Laster opp …';
  google.script.run.withSuccessHandler(() => { $('m').textContent = 'Ferdig! Last nettsiden på nytt for å se bildet.'; setTimeout(() => google.script.host.close(), 1800); })
    .withFailureHandler(e => { $('b').disabled = false; $('m').textContent = 'Gikk ikke: ' + e.message; }).lagreBilde({ ark: D.ark, rad: D.rad, tittel: D.tittel, bilde: ut });
};
</script></body></html>`;
