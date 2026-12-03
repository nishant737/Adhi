/**
 * Aadhi Careers — Google Apps Script
 *
 * Paste this into the Google Sheet: Extensions → Apps Script. Then:
 *   1. Run `setup` once (pick it in the toolbar and press Run) to create the tabs.
 *   2. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone.
 *   3. Copy the Web app URL and set it as NEXT_PUBLIC_SHEET_URL in Vercel.
 *
 * After editing this script, publish a new version: Deploy → Manage deployments → Edit → New version.
 *
 * Day to day the client only edits the "Openings" tab (see the "How to use" tab the setup creates):
 * add a row to post a job, delete the row or set Active to "No" to take it down.
 * The website picks up changes within about a minute.
 */

const APPLICATIONS = "Applications";
const OPENINGS = "Openings";
const HELP = "How to use";
const ENQUIRIES = "Enquiries";
const CV_FOLDER = "Aadhi CVs";
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const CV_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const MAX_TEXT = 1000; // longest value kept per cell

const APPLICATION_HEADERS = ["Date", "Type", "Role", "Location", "Name", "Phone", "Email", "Experience", "Preferred location", "CV"];
const ENQUIRY_HEADERS = ["Date", "Company", "Name", "Phone", "Email", "Service", "Positions", "Requirements"];
const OPENING_HEADERS = ["Title", "Location", "Region", "Type", "Experience", "Salary", "Active"];

// Creates the tabs with headers (safe to run again; it never deletes data).
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureSheet(ss, APPLICATIONS, APPLICATION_HEADERS);
  ensureSheet(ss, ENQUIRIES, ENQUIRY_HEADERS);
  const openings = ensureSheet(ss, OPENINGS, OPENING_HEADERS);
  if (openings.getLastRow() === 1) {
    openings.getRange(2, 1, 6, OPENING_HEADERS.length).setValues([
      ["Assistant Asset Manager", "Mangalore", "India", "Full time", "", "₹20,000 to ₹30,000", "Yes"],
      ["Accountant", "India", "India", "Full time", "", "", "Yes"],
      ["Assistant Store Manager", "India", "India", "Full time", "", "", "Yes"],
      ["Civil Engineer", "India", "India", "Full time", "", "", "Yes"],
      ["Caregiver", "Israel", "Abroad", "Full time", "", "", "Yes"],
      ["Registered Nurse", "Abroad", "Abroad", "Full time", "", "", "Yes"],
    ]);
  }

  // Drop-downs, so Region and Active can't be mistyped
  const rows = openings.getMaxRows() - 1;
  const list = (values) => SpreadsheetApp.newDataValidation().requireValueInList(values, true).setAllowInvalid(false).build();
  openings.getRange(2, OPENING_HEADERS.indexOf("Region") + 1, rows).setDataValidation(list(["India", "Abroad"]));
  openings.getRange(2, OPENING_HEADERS.indexOf("Type") + 1, rows).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(["Full time", "Part time", "Contract"], true).setAllowInvalid(true).build()
  );
  openings.getRange(2, OPENING_HEADERS.indexOf("Active") + 1, rows).setDataValidation(list(["Yes", "No"]));
  openings.setColumnWidth(1, 240);
  openings.setColumnWidth(6, 180);

  writeHelp(ss);
  ss.setActiveSheet(openings);
  DriveApp.getFoldersByName(CV_FOLDER).hasNext() || DriveApp.createFolder(CV_FOLDER);
}

// Plain-language instructions for the client, in their own tab
function writeHelp(ss) {
  const sheet = ss.getSheetByName(HELP) || ss.insertSheet(HELP);
  sheet.clear();
  const lines = [
    ["How to manage job openings on the website"],
    [""],
    ["POST A JOB"],
    ["Go to the Openings tab and fill in a new row. Only Title and Region are needed; the rest is optional."],
    ["Region: pick India or Abroad (this drives the India / Abroad filter on the website)."],
    ["Active: pick Yes."],
    [""],
    ["TAKE A JOB DOWN"],
    ["Either delete the row, or set Active to No (keeps it in the sheet so you can re-post it later by setting Yes)."],
    [""],
    ["HOW LONG IT TAKES"],
    ["Changes show on the website within about a minute. Refresh the Jobs page to see them."],
    [""],
    ["PLEASE DON'T"],
    ["Rename, move or delete the column headings in row 1 of the Openings tab."],
    ["Rename the Openings, Applications or Enquiries tabs."],
    [""],
    ["WHERE APPLICATIONS GO"],
    ["Applications: every job application and \"Didn't find your role?\" request. The CV column links to the file in the \"Aadhi CVs\" Google Drive folder."],
    ["Enquiries: every business enquiry from the Contact Us page."],
    ["Taking a job down never deletes anyone's application."],
  ];
  sheet.getRange(1, 1, lines.length, 1).setValues(lines).setWrap(true).setVerticalAlignment("top");
  sheet.setColumnWidth(1, 720);
  sheet.getRange(1, 1).setFontSize(14).setFontWeight("bold");
  ["POST A JOB", "TAKE A JOB DOWN", "HOW LONG IT TAKES", "PLEASE DON'T", "WHERE APPLICATIONS GO"].forEach((h) => {
    const row = lines.findIndex((l) => l[0] === h) + 1;
    sheet.getRange(row, 1).setFontWeight("bold").setFontColor("#3f74b5");
  });
}

// Website reads the open jobs from the "Openings" tab.
function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(OPENINGS);
  if (!sheet || sheet.getLastRow() < 2) return reply({ jobs: [] });
  const [head, ...rows] = sheet.getDataRange().getDisplayValues();
  const keys = head.map((h) => String(h).trim().toLowerCase());
  const jobs = rows
    .map((r) => Object.fromEntries(keys.map((k, i) => [k, String(r[i]).trim()])))
    .filter((j) => j.title && !/^(no|n|false|closed|filled|0)$/i.test(j.active || ""));
  return reply({ jobs });
}

// Website sends applications ("application" with a CV) and job requests ("request").
function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    // Same rules as the website's forms, so junk can't be posted straight to the sheet
    const problem = invalid(d);
    if (problem) return reply({ ok: false, error: problem });
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    // Business enquiries from the Contact section have their own tab
    if (d.kind === "enquiry") {
      ensureSheet(ss, ENQUIRIES, ENQUIRY_HEADERS).appendRow([
        new Date(),
        ...[d.company, d.name, d.phone, d.email, d.service, d.positions, d.message].map(cell),
      ]);
      return reply({ ok: true });
    }

    const sheet = ensureSheet(ss, APPLICATIONS, APPLICATION_HEADERS);

    let cv = "";
    if (d.cv && d.cv.base64) {
      const bytes = Utilities.base64Decode(d.cv.base64);
      if (bytes.length > MAX_BYTES) return reply({ ok: false, error: "File is larger than 5 MB" });
      const okType = CV_TYPES.indexOf(d.cv.type) !== -1 || /\.(pdf|docx?)$/i.test(String(d.cv.name));
      if (!okType) return reply({ ok: false, error: "Only PDF or Word files are accepted" });
      const folders = DriveApp.getFoldersByName(CV_FOLDER);
      const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(CV_FOLDER);
      const file = folder.createFile(
        Utilities.newBlob(bytes, d.cv.type || "application/octet-stream", `${clean(d.role) || "CV"} - ${clean(d.name)} - ${clean(d.cv.name)}`)
      );
      cv = file.getUrl();
    }

    const type = d.kind === "request" ? "Job request" : "Job application";
    sheet.appendRow([new Date(), type, ...[d.role, d.location, d.name, d.phone, d.email, d.experience, d.preferredLocation].map(cell), cv]);
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  }
}

// Returns what's wrong with a submission, or "" when it's fine.
function invalid(d) {
  const NAME = /^[\p{L}\p{M}]+(?: [\p{L}\p{M}]+)*$/u;
  const PHONE = /^\+\d{1,4} \d{6,12}$/; // "+91 9876543210"
  const EMAIL = /^[a-z0-9](?:[a-z0-9._%+-]*[a-z0-9])?@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/;
  const name = clean(d.name);
  if (!NAME.test(name) || name.replace(/\s/g, "").length < 2) return "Please enter a valid name";
  if (!PHONE.test(clean(d.phone))) return "Please enter a valid phone number";
  const email = clean(d.email);
  if (email && !EMAIL.test(email)) return "Please enter a valid email";
  if (d.kind === "enquiry" && !clean(d.company)) return "Company name is required";
  if (d.kind === "request" && !clean(d.role)) return "Job title is required";
  return "";
}

// Trims and shortens what visitors typed.
function clean(value) {
  return String(value == null ? "" : value).trim().slice(0, MAX_TEXT);
}

// A cell value from a visitor. Text starting with = + - or @ would run as a formula in
// Sheets, so it gets a leading apostrophe and is always shown as plain text.
function cell(value) {
  const text = clean(value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function ensureSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
  }
  return sheet;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
