var SHEET_NAME = "Appointments";

var HEADERS = [
  "Timestamp",
  "Appointment ID",
  "Name",
  "Phone",
  "Email",
  "Age",
  "Gender",
  "Payment Method",
  "Doctor",
  "Date",
  "Time",
  "Message",
  "Status",
];

function doGet(e) {
  var action = String((e && e.parameter && e.parameter.action) || "").trim();

  if (action === "appointments") {
    try {
      return jsonOutput({
        success: true,
        appointments: getAppointments(),
      });
    } catch (error) {
      return jsonOutput({
        success: false,
        message: error && error.message ? error.message : "Could not load appointments",
        appointments: [],
      });
    }
  }

  try {
    return HtmlService.createHtmlOutputFromFile("index");
  } catch (error) {
    return ContentService.createTextOutput(
      "Baby Memorial Hospital appointment service is running."
    ).setMimeType(ContentService.MimeType.TEXT);
  }
}

function doPost(e) {
  try {
    var data = parseRequest(e);
    var action = String(data.action || "").trim();

    if (action === "updateAppointmentStatus") {
      return jsonOutput(updateAppointmentStatus(data));
    }

    var appointmentId = appendAppointment(data);
    return jsonOutput({
      success: true,
      message: "Appointment saved successfully",
      appointmentId: appointmentId,
    });
  } catch (error) {
    return jsonOutput({
      success: false,
      message: error && error.message ? error.message : "Could not process request",
    });
  }
}

function parseRequest(e) {
  if (e && e.postData && e.postData.contents) {
    var text = e.postData.contents;
    try {
      return JSON.parse(text);
    } catch (error) {
      if (e.parameter && Object.keys(e.parameter).length) {
        return e.parameter;
      }
      throw new Error("Invalid request body");
    }
  }
  return (e && e.parameter) || {};
}

function appendAppointment(data) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);

  try {
    var sheet = getSheet();
    var headers = getHeaders(sheet);
    var appointmentId = String(data.appointmentId || "").trim() || generateAppointmentId();

    var record = {
      timestamp: new Date(),
      appointmentid: appointmentId,
      name: String(data.name || "").trim(),
      phone: String(data.phone || "").trim(),
      email: String(data.email || "").trim(),
      age: data.age == null ? "" : String(data.age).trim(),
      gender: String(data.gender || "").trim(),
      paymentmethod: String(data.paymentMethod || "").trim(),
      doctor: String(data.doctor || "").trim(),
      date: String(data.date || "").trim(),
      time: String(data.time || "").trim(),
      message: String(data.message || "").trim(),
      status: "Requested",
    };

    var row = headers.map(function (header) {
      var field = fieldForKey(normalizeHeader(header));
      return field && Object.prototype.hasOwnProperty.call(record, field)
        ? record[field]
        : "";
    });

    sheet.appendRow(row);
    return appointmentId;
  } finally {
    lock.releaseLock();
  }
}

function getAppointments() {
  var sheet = getSheet();
  var lastRow = sheet.getLastRow();
  var lastColumn = sheet.getLastColumn();

  if (lastRow < 2 || lastColumn < 1) {
    return [];
  }

  var values = sheet.getRange(1, 1, lastRow, lastColumn).getValues();
  var headers = values.shift();

  return values
    .filter(function (row) {
      return row.some(function (cell) {
        return String(cell).trim() !== "";
      });
    })
    .map(function (row) {
      return toClientAppointment(rowToObject(headers, row));
    });
}

function updateAppointmentStatus(data) {
  var appointmentId = String(data.appointmentId || data.id || "").trim();
  var status = normalizeStatus(data.status);

  if (!appointmentId) {
    return { success: false, message: "Missing appointmentId" };
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);

  try {
    var sheet = getSheet();
    var lastRow = sheet.getLastRow();
    var lastColumn = sheet.getLastColumn();

    if (lastRow < 2 || lastColumn < 1) {
      return { success: false, message: "No appointments found" };
    }

    var values = sheet.getRange(1, 1, lastRow, lastColumn).getValues();
    var headers = values[0];
    var idColumn = findColumn(headers, "appointmentid");
    var statusColumn = findColumn(headers, "status");

    if (idColumn === -1) {
      return { success: false, message: "Appointment ID column not found" };
    }

    if (statusColumn === -1) {
      statusColumn = lastColumn;
      sheet.getRange(1, lastColumn + 1).setValue("Status");
    }

    for (var index = 1; index < values.length; index += 1) {
      if (String(values[index][idColumn]).trim() === appointmentId) {
        sheet.getRange(index + 1, statusColumn + 1).setValue(status);
        return {
          success: true,
          message: "Status updated successfully",
          appointmentId: appointmentId,
          status: status,
        };
      }
    }

    return { success: false, message: "Appointment not found" };
  } finally {
    lock.releaseLock();
  }
}

function getSheet() {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    var sheets = spreadsheet.getSheets();
    sheet = sheets.length ? sheets[0] : spreadsheet.insertSheet(SHEET_NAME);
  }

  ensureHeaders(sheet);
  return sheet;
}

function ensureHeaders(sheet) {
  var lastColumn = sheet.getLastColumn();
  var headers =
    lastColumn > 0 ? sheet.getRange(1, 1, 1, lastColumn).getValues()[0] : [];
  var hasHeaders = headers.some(function (value) {
    return String(value).trim() !== "";
  });

  if (!hasHeaders) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    return;
  }

  var existing = {};
  headers.forEach(function (header) {
    var field = fieldForKey(normalizeHeader(header));
    if (field) {
      existing[field] = true;
    }
  });

  var missing = HEADERS.filter(function (header) {
    var field = fieldForKey(normalizeHeader(header));
    return !existing[field];
  });

  if (missing.length) {
    sheet
      .getRange(1, Math.max(lastColumn, headers.length) + 1, 1, missing.length)
      .setValues([missing]);
  }
}

function getHeaders(sheet) {
  var lastColumn = sheet.getLastColumn();
  if (lastColumn < 1) {
    ensureHeaders(sheet);
    lastColumn = sheet.getLastColumn();
  }
  return sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
}

function rowToObject(headers, row) {
  var record = {};

  headers.forEach(function (header, index) {
    var field = fieldForKey(normalizeHeader(header));
    if (!field) {
      return;
    }
    if (record[field] !== undefined && String(record[field]).trim() !== "") {
      return;
    }
    record[field] = row[index];
  });

  return record;
}

function toClientAppointment(record) {
  var dateValue = record.date;
  if (dateValue instanceof Date) {
    dateValue = Utilities.formatDate(
      dateValue,
      Session.getScriptTimeZone(),
      "yyyy-MM-dd"
    );
  } else {
    dateValue = String(dateValue || "");
    var dateMatch = dateValue.match(/\d{4}-\d{2}-\d{2}/);
    if (dateMatch) {
      dateValue = dateMatch[0];
    }
  }

  var timeValue = record.time;
  if (timeValue instanceof Date) {
    timeValue = Utilities.formatDate(
      timeValue,
      Session.getScriptTimeZone(),
      "h:mm a"
    );
  } else {
    timeValue = String(timeValue || "");
  }

  var createdAt = record.timestamp;
  if (createdAt instanceof Date) {
    createdAt = createdAt.toISOString();
  } else {
    createdAt = String(createdAt || "");
  }

  return {
    id: String(record.appointmentid || ""),
    createdAt: createdAt,
    name: String(record.name || ""),
    phone: String(record.phone || ""),
    email: String(record.email || ""),
    age: String(record.age == null ? "" : record.age),
    gender: String(record.gender || ""),
    paymentMethod: String(record.paymentmethod || ""),
    doctor: String(record.doctor || ""),
    date: dateValue,
    time: timeValue,
    message: String(record.message || ""),
    status: String(record.status || "Requested"),
  };
}

function findColumn(headers, field) {
  for (var index = 0; index < headers.length; index += 1) {
    if (fieldForKey(normalizeHeader(headers[index])) === field) {
      return index;
    }
  }
  return -1;
}

function fieldForKey(key) {
  var aliases = {
    timestamp: ["timestamp", "bookedon", "createdat", "datecreated", "submittedon"],
    appointmentid: ["appointmentid", "id", "appointmentno", "bookingid", "bookingno"],
    name: ["name", "patientname", "fullname", "patient"],
    phone: ["phone", "mobile", "phonenumber", "contact", "contactnumber"],
    email: ["email", "emailaddress"],
    age: ["age"],
    gender: ["gender", "sex"],
    paymentmethod: ["paymentmethod", "payment", "methodofpayment"],
    doctor: ["doctor", "doctorname", "doctorselected", "specialist"],
    date: ["date", "appointmentdate", "preferreddate", "bookingdate"],
    time: ["time", "appointmenttime", "preferredtime", "bookingtime"],
    message: ["message", "reason", "reasonforvisit", "notes", "symptoms"],
    status: ["status", "appointmentstatus", "bookingstatus"],
  };

  for (var field in aliases) {
    if (aliases[field].indexOf(key) !== -1) {
      return field;
    }
  }

  return null;
}

function normalizeHeader(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function normalizeStatus(value) {
  var status = String(value || "").trim().toLowerCase();

  if (status === "confirmed" || status === "approved") {
    return "Confirmed";
  }
  if (status === "completed" || status === "done" || status === "visited") {
    return "Completed";
  }
  if (status === "cancelled" || status === "canceled") {
    return "Cancelled";
  }
  return "Requested";
}

function generateAppointmentId() {
  return "CP" + new Date().getTime() + Math.floor(Math.random() * 900 + 100);
}

function jsonOutput(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}
