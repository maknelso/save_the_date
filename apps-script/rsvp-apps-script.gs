// Paste into Extensions > Apps Script in your Google Sheet, then Deploy > New deployment > Web app
// (Execute as: Me, Who has access: Anyone). Copy the Web app URL into SHEET_URL in the page.
function clean(v) {
  v = String(v || '').trim().slice(0, 100);
  return /^[=+\-@]/.test(v) ? "'" + v : v; // block spreadsheet formula injection
}
function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  var tab = d.attending === 'yes' ? 'Joyfully Accept' : 'Regretfully Decline';
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(tab) || ss.insertSheet(tab);
  if (sh.getLastRow() === 0) sh.appendRow(['Timestamp', 'First name', 'Last name']);
  sh.appendRow([new Date(), clean(d.first), clean(d.last)]);
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
