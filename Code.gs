const SPREADSHEET_ID = "1iWv-ddP5ukMeI2hWVDvflmEdnhjWTqq__3WdCOo3Vm8";
const SHEET_NAME = "Bookings";

// Keep these private. Do not publish this Apps Script source in your public GitHub repo.
const ADMIN_TOKEN = "ELEVAC-ADMIN-7319";
const AGENT_TOKEN = "aZBvE3I0ey2nc3oQiQrU92Keo935Ax37VjTJ67KoFGo";

const HEADERS = [
  "Booking ID", "Customer Name", "Mobile Number", "House / Flat Number",
  "Street Name", "Area / Locality", "City", "Pincode", "Landmark",
  "Agent Name", "Booking Status", "Date of Completion"
];

function getSheet_() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error("Bookings sheet not found. Check the tab name.");
  return sheet;
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  const callback = String(p.callback || "");
  let result;
  try {
    if (p.action === "health") {
      result = { success: true, message: "ELEVAC Booking API is working" };
    } else {
      const role = String(p.role || "");
      const expected = role === "admin" ? ADMIN_TOKEN : role === "agent" ? AGENT_TOKEN : "";
      if (!expected || !safeEqual_(String(p.key || ""), expected)) {
        throw new Error("Access denied. Please use the correct private portal link.");
      }
      result = handlePortalAction_(p, role);
    }
  } catch (err) {
    result = { success: false, error: err.message || String(err) };
  }

  const json = JSON.stringify(result).replace(/</g, "\\u003c");
  if (callback && /^[A-Za-z_$][0-9A-Za-z_$\.]*$/.test(callback)) {
    return ContentService.createTextOutput(callback + "(" + json + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function handlePortalAction_(p, role) {
  const sheet = getSheet_();
  const action = String(p.action || "list");
  if (action === "list") {
    const last = sheet.getLastRow();
    if (last < 2) return { success: true, bookings: [] };
    const rows = sheet.getRange(2, 1, last - 1, 12).getDisplayValues();
    const bookings = rows.filter(r => r[0]).map(r => ({
      id: r[0], name: r[1], phone: r[2], house: r[3], street: r[4],
      area: r[5], city: r[6], pincode: r[7], landmark: r[8],
      agent: r[9], status: r[10] || "Received", completed: r[11]
    })).reverse();
    return { success: true, bookings: bookings };
  }

  const id = String(p.id || "").trim();
  if (!id) throw new Error("Booking ID is missing.");
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const row = findBookingRow_(sheet, id);
    if (!row) throw new Error("Booking not found.");
    const status = String(sheet.getRange(row, 11).getDisplayValue() || "Received");

    if (action === "confirm" && role === "admin") {
      if (status !== "Received") throw new Error("Only Received bookings can be confirmed.");
      sheet.getRange(row, 11).setValue("Pending");
      return { success: true, message: "Booking confirmed and moved to Pending." };
    }

    if (action === "accept" && role === "agent") {
      if (status !== "Pending") throw new Error("This booking is no longer available. Refresh the list.");
      const agent = clean_(p.agent, 80);
      if (!agent) throw new Error("Enter your name before accepting this booking.");
      sheet.getRange(row, 10).setValue(agent);
      sheet.getRange(row, 11).setValue("Assigned");
      return { success: true, message: "Booking assigned to " + agent + "." };
    }

    if (action === "complete" && role === "agent") {
      if (status !== "Assigned") throw new Error("Only an assigned booking can be completed.");
      const currentAgent = String(sheet.getRange(row, 10).getDisplayValue()).trim();
      const agent = clean_(p.agent, 80);
      if (!agent || agent.toLowerCase() !== currentAgent.toLowerCase()) {
        throw new Error("Enter the same agent name that accepted this booking.");
      }
      const completionDate = String(p.date || "").trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(completionDate)) throw new Error("Select a valid completion date.");
      sheet.getRange(row, 10).setValue(agent);
      sheet.getRange(row, 11).setValue("Completed");
      sheet.getRange(row, 12).setValue(completionDate);
      return { success: true, message: "Booking marked as completed." };
    }
    throw new Error("This action is not allowed for this portal.");
  } finally {
    lock.releaseLock();
  }
}

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    let bookingId;
    try {
      const sheet = getSheet_();
      bookingId = "ELEVAC-" + Date.now();
      sheet.appendRow([
        bookingId,
        clean_(data.name, 120),
        clean_(data.phone, 25),
        clean_(data.house, 120),
        clean_(data.street, 160),
        clean_(data.area, 160),
        clean_(data.city, 100),
        clean_(data.pincode, 12),
        clean_(data.landmark, 160),
        "",
        "Received",
        ""
      ]);
    } finally {
      lock.releaseLock();
    }
    return ContentService.createTextOutput(JSON.stringify({
      success: true, message: "Booking received", bookingId: bookingId
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false, error: err.message || String(err)
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function findBookingRow_(sheet, bookingId) {
  const last = sheet.getLastRow();
  if (last < 2) return 0;
  const found = sheet.getRange(2, 1, last - 1, 1)
    .createTextFinder(bookingId).matchEntireCell(true).findNext();
  return found ? found.getRow() : 0;
}

function clean_(value, maxLength) {
  return String(value == null ? "" : value).trim().slice(0, maxLength);
}

function safeEqual_(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
