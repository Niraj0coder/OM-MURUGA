/**
 * Om Muruga Enterprises - enquiry receiver.
 * Bound to a Google Sheet (Extensions > Apps Script). Each website enquiry
 * becomes a row in the "Enquiries" sheet, and an email alert is sent.
 */
const NOTIFY_EMAIL = 'ommurugaeps057@gmail.com';
const SHEET_NAME = 'Enquiries';
const HEADERS = ['Received', 'Name', 'Phone', 'Material', 'Requirement', 'Status'];

function doPost(e) {
  try {
    const p = e.parameter;
    const sheet = getSheet_();
    sheet.appendRow([new Date(), p.name || '', "'" + (p.phone || ''), p.material || '', p.message || '', 'New']);
    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, 'New enquiry from ' + (p.name || 'website'),
        'Name: ' + p.name + '\nPhone: ' + p.phone + '\nMaterial: ' + p.material + '\n\n' + p.message);
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doGet() { return json_({ ok: true, service: 'enquiry' }); }

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sh;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
