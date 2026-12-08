/**
 * @OnlyCurrentDoc
 * (Limits this script to the one sheet it's attached to.)
 *
 * OST Practice: results receiver for a Google Sheet.
 *
 * Paste this whole file into Extensions > Apps Script in your results sheet,
 * then deploy it as a web app (see SETUP-GOOGLE-SHEET.md).
 *
 * Every submitted test adds one row to a tab named after the subject
 * ("Algebra I" or "Geometry"). Tabs and column headers are created automatically.
 */

var FIXED_COLUMNS = ["Submitted", "First name", "Last name", "Period", "Subject", "Test",
  "Score", "Out of", "Percent", "Minutes"];
var ID_COLUMN = "Submission ID";

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000); // many students may submit at the same moment
    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var tabName = clean_(data.subject || "Results").slice(0, 90) || "Results";
    var sheet = ss.getSheetByName(tabName) || ss.insertSheet(tabName);

    var questionHeaders = (data.questions || []).map(function (q) {
      return "Q" + q.n + " (" + q.standard + ")";
    });
    var headers = ensureHeaders_(sheet, FIXED_COLUMNS.concat(questionHeaders).concat([ID_COLUMN]));

    // Skip duplicates (the site retries if a connection drops).
    var idCol = headers.indexOf(ID_COLUMN) + 1;
    if (data.submissionId && sheet.getLastRow() > 1) {
      var found = sheet.getRange(2, idCol, sheet.getLastRow() - 1, 1)
        .createTextFinder(String(data.submissionId)).matchEntireCell(true).findNext();
      if (found) return json_({ ok: true, duplicate: true });
    }

    var values = {
      "Submitted": new Date(),
      "First name": clean_(data.first),
      "Last name": clean_(data.last),
      "Period": clean_(data.period),
      "Subject": clean_(data.subject),
      "Test": clean_(data.test),
      "Score": num_(data.score),
      "Out of": num_(data.maxScore),
      "Percent": num_(data.percent),
      "Minutes": num_(data.minutes)
    };
    values[ID_COLUMN] = clean_(data.submissionId);
    (data.questions || []).forEach(function (q, i) { values[questionHeaders[i]] = num_(q.points); });

    sheet.appendRow(headers.map(function (h) {
      return Object.prototype.hasOwnProperty.call(values, h) ? values[h] : "";
    }));
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Visiting the web app URL in a browser shows this, to confirm it's running.
function doGet() {
  return json_({ ok: true, message: "OST Practice results receiver is running." });
}

function ensureHeaders_(sheet, wanted) {
  var lastCol = sheet.getLastColumn();
  var headers = lastCol ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(String) : [];
  var missing = wanted.filter(function (h) { return headers.indexOf(h) < 0; });
  if (missing.length) {
    sheet.getRange(1, headers.length + 1, 1, missing.length).setValues([missing]);
    headers = headers.concat(missing);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return headers;
}

// Text from students: trimmed, length-limited, and never treated as a formula.
function clean_(v) {
  var s = String(v == null ? "" : v).trim().slice(0, 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function num_(v) {
  var n = Number(v);
  return isFinite(n) ? n : "";
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
