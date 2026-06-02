/* ============================================
   Magelang AI Expo 2026 — Booth Booking Backend
   Google Apps Script: Interactive Seat Booking Handler

   DEPLOY: Deploy as Web App (Execute as: Me, Access: Anyone)
   SHEET:  Create a Google Sheet, paste its ID below
   NOTE:   This script is separate from submissions.gs.
   ============================================ */

const BOOKING_CONFIG = {
  SPREADSHEET_ID: '1fDTu3ZCNGzW2YXpfiSq5zJAUks5bfbXcs5spBY6OMGE',
  SHEET_NAME: 'Bookings',
  ORGANIZER_EMAILS: ['Contact@data-sorcerers.com'],
  EVENT_NAME: 'Magelang AI Expo 2026',
  EVENT_DATE: '4 Juni 2026',
  EVENT_VENUE: 'Lokal Folk Cafe, Magelang',
  ID_PREFIX: 'MAE',
  MAX_PAYLOAD_KB: 32
};

const BOOKING_COLUMNS = [
  'Booking Code',
  'Waktu Submit',
  'Nama Lengkap',
  'Email',
  'WhatsApp',
  'Instansi',
  'Kategori Peserta',
  'Booth ID',
  'Booth Label',
  'Area',
  'Session',
  'Waktu',
  'Status',
  'Catatan Admin'
];

const BOOKING_COL = {
  CODE: 0, TIMESTAMP: 1, NAME: 2, EMAIL: 3, PHONE: 4,
  ORGANIZATION: 5, CATEGORY: 6, BOOTH_ID: 7, BOOTH_LABEL: 8,
  AREA: 9, SESSION: 10, TIME: 11, STATUS: 12, NOTES: 13
};

const BOOKING_REQUIRED = ['name', 'email', 'phone', 'organization', 'category', 'boothId', 'area', 'session', 'time'];

const ALLOWED_BOOKING_CATEGORIES = [
  'Founder / Builder',
  'Business Owner',
  'Investor / Partner',
  'Community Member'
];

function doPost(e) {
  try {
    var payload = parseBookingPayload(e);
    validateBookingPayload(payload);
    var bookingCode = saveBookingWithLock(payload);
    return jsonOk({ success: true, bookingCode: bookingCode, message: 'Booking berhasil dikonfirmasi.' });
  } catch (err) {
    if (err.isPublic) {
      return jsonError(err.message, err.code || 400);
    }
    console.error('booking doPost error:', err);
    return jsonError('Terjadi kesalahan server. Silakan coba lagi.', 500);
  }
}

function doGet() {
  try {
    return jsonOk({
      success: true,
      service: 'magelang-ai-expo-bookings',
      bookedSeats: getActiveBookedBooths()
    });
  } catch (err) {
    console.error('booking doGet error:', err);
    return jsonError('Gagal mengambil data booking.', 500);
  }
}

function parseBookingPayload(e) {
  if (!e || !e.postData || !e.postData.contents) {
    throw publicError('Request body kosong.', 400);
  }

  var sizeKB = (e.postData.contents.length / 1024);
  if (sizeKB > BOOKING_CONFIG.MAX_PAYLOAD_KB) {
    throw publicError('Payload terlalu besar.', 413);
  }

  var data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (_) {
    throw publicError('Format JSON tidak valid.', 400);
  }

  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw publicError('Data harus berupa objek.', 400);
  }

  var sanitized = {};
  var fields = ['name', 'email', 'phone', 'organization', 'category', 'boothId', 'boothLabel', 'area', 'session', 'time'];
  for (var i = 0; i < fields.length; i++) {
    var key = fields[i];
    var val = data[key];
    sanitized[key] = (typeof val === 'string') ? val.trim() : '';
    if (key === 'email') sanitized[key] = sanitized[key].toLowerCase();
  }

  return sanitized;
}

function validateBookingPayload(p) {
  var errors = [];

  for (var i = 0; i < BOOKING_REQUIRED.length; i++) {
    if (!p[BOOKING_REQUIRED[i]]) {
      errors.push(BOOKING_REQUIRED[i] + ' wajib diisi.');
    }
  }

  if (p.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.email)) {
    errors.push('Format email tidak valid.');
  }

  if (p.phone && !/^\+?[\d\s\-()]{6,30}$/.test(p.phone)) {
    errors.push('Format nomor WhatsApp tidak valid.');
  }
  if (p.phone && p.phone.replace(/\D/g, '').length < 6) {
    errors.push('Nomor WhatsApp terlalu pendek (min. 6 digit).');
  }

  if (p.name && p.name.trim().length < 2) {
    errors.push('Nama terlalu pendek (min. 2 karakter).');
  }
  if (p.name && p.name.length > 200) {
    errors.push('Nama terlalu panjang.');
  }
  if (p.organization && p.organization.length > 200) {
    errors.push('Instansi terlalu panjang.');
  }

  if (p.category && ALLOWED_BOOKING_CATEGORIES.indexOf(p.category) === -1) {
    errors.push('Kategori peserta tidak valid.');
  }

  if (p.boothId && !/^BOOTH-\d{2}$/.test(p.boothId)) {
    errors.push('Booth tidak valid.');
  }

  if (errors.length > 0) {
    throw publicError(errors.join(' '), 422);
  }
}

function saveBookingWithLock(p) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    checkBoothAvailable(p.boothId);
    var bookingCode = generateBookingCode(p.boothId);
    saveBookingToSheet(p, bookingCode);
    sendBookingOrganizerEmail(p, bookingCode);
    sendBookingParticipantEmail(p, bookingCode);
    return bookingCode;
  } finally {
    lock.releaseLock();
  }
}

function getBookingSheet() {
  var ss = SpreadsheetApp.openById(BOOKING_CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(BOOKING_CONFIG.SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(BOOKING_CONFIG.SHEET_NAME);
    sheet.appendRow(BOOKING_COLUMNS);
  }

  formatBookingSheet(sheet);
  return sheet;
}

function checkBoothAvailable(boothId) {
  var sheet = getBookingSheet();
  var data = sheet.getDataRange().getValues();
  if (data.length <= 1) return;

  for (var i = data.length - 1; i >= 1; i--) {
    var row = data[i];
    var status = String(row[BOOKING_COL.STATUS] || '').trim().toLowerCase();
    if (String(row[BOOKING_COL.BOOTH_ID] || '') === boothId && status !== 'cancelled' && status !== 'dibatalkan') {
      throw publicError('Booth ini sudah dibooking. Silakan pilih booth lain.', 409);
    }
  }
}

function getActiveBookedBooths() {
  var sheet = getBookingSheet();
  var data = sheet.getDataRange().getValues();
  var booked = [];

  if (data.length <= 1) return booked;

  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var boothId = String(row[BOOKING_COL.BOOTH_ID] || '');
    var status = String(row[BOOKING_COL.STATUS] || '').trim().toLowerCase();

    if (boothId && status !== 'cancelled' && status !== 'dibatalkan') {
      booked.push(boothId);
    }
  }

  return booked;
}

function generateBookingCode(boothId) {
  var cleanBooth = String(boothId || '').replace(/[^A-Z0-9]/g, '');
  var stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'MMddHHmmss');
  return BOOKING_CONFIG.ID_PREFIX + '-BOOK-' + cleanBooth + '-' + stamp;
}

function saveBookingToSheet(p, bookingCode) {
  var sheet = getBookingSheet();
  var now = new Date();

  sheet.appendRow([
    bookingCode,
    now,
    sanitiseForSheet(p.name),
    sanitiseForSheet(p.email),
    sanitiseForSheet(p.phone),
    sanitiseForSheet(p.organization),
    sanitiseForSheet(p.category),
    sanitiseForSheet(p.boothId),
    sanitiseForSheet(p.boothLabel),
    sanitiseForSheet(p.area),
    sanitiseForSheet(p.session),
    sanitiseForSheet(p.time),
    'Confirmed',
    ''
  ]);

  SpreadsheetApp.flush();
  formatBookingSheet(sheet);
}

function setupBookingSheet() {
  var sheet = getBookingSheet();
  formatBookingSheet(sheet);

  SpreadsheetApp.flush();
  Logger.log('Sheet "' + BOOKING_CONFIG.SHEET_NAME + '" is ready.');
}

function formatBookingSheet(sheet) {
  if (!sheet) return;

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(BOOKING_COLUMNS);
  }

  ensureBookingHeader(sheet);

  var header = sheet.getRange(1, 1, 1, BOOKING_COLUMNS.length);
  header
    .setFontWeight('bold')
    .setBackground('#0c4a6e')
    .setFontColor('#ffffff')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle')
    .setWrap(true);

  sheet.setFrozenRows(1);
  sheet.setRowHeight(1, 36);

  var widths = [190, 150, 180, 220, 140, 190, 170, 110, 110, 220, 220, 120, 120, 220];
  for (var i = 0; i < widths.length; i++) {
    sheet.setColumnWidth(i + 1, widths[i]);
  }

  if (sheet.getMaxRows() > 1) {
    var body = sheet.getRange(2, 1, sheet.getMaxRows() - 1, BOOKING_COLUMNS.length);
    body
      .setVerticalAlignment('middle')
      .setWrap(true)
      .setFontSize(10);
  }

  var statusCol = BOOKING_COL.STATUS + 1;
  var validation = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Confirmed', 'Checked In', 'Cancelled', 'Dibatalkan'], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, statusCol, 1000, 1).setDataValidation(validation);

  if (sheet.getLastRow() > 1) {
    var statusRange = sheet.getRange(2, statusCol, sheet.getLastRow() - 1, 1);
    var rules = [
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo('Confirmed')
        .setBackground('#dcfce7')
        .setFontColor('#166534')
        .setRanges([statusRange])
        .build(),
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo('Checked In')
        .setBackground('#dbeafe')
        .setFontColor('#1d4ed8')
        .setRanges([statusRange])
        .build(),
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo('Cancelled')
        .setBackground('#fee2e2')
        .setFontColor('#991b1b')
        .setRanges([statusRange])
        .build(),
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo('Dibatalkan')
        .setBackground('#fee2e2')
        .setFontColor('#991b1b')
        .setRanges([statusRange])
        .build()
    ];
    sheet.setConditionalFormatRules(rules);
  }
}

function ensureBookingHeader(sheet) {
  var firstRow = sheet.getRange(1, 1, 1, BOOKING_COLUMNS.length).getValues()[0];
  var headerMatches = true;

  for (var i = 0; i < BOOKING_COLUMNS.length; i++) {
    if (String(firstRow[i] || '') !== BOOKING_COLUMNS[i]) {
      headerMatches = false;
      break;
    }
  }

  if (headerMatches) return;

  sheet.insertRowBefore(1);
  sheet.getRange(1, 1, 1, BOOKING_COLUMNS.length).setValues([BOOKING_COLUMNS]);
}

function sendBookingParticipantEmail(p, bookingCode) {
  var subject = 'E-Ticket Booking Magelang AI Expo 2026 — ' + bookingCode;
  var body = bookingEmailHtml(p, bookingCode);
  try {
    MailApp.sendEmail({
      to: p.email,
      subject: subject,
      htmlBody: body,
      name: BOOKING_CONFIG.EVENT_NAME
    });
  } catch (err) {
    console.error('Booking participant email failed:', err);
  }
}

function sendBookingOrganizerEmail(p, bookingCode) {
  var subject = '[Booking Booth] ' + bookingCode + ' — ' + p.boothId;
  var body = '<p>Booking booth baru untuk ' + escHtml(BOOKING_CONFIG.EVENT_NAME) + '.</p>' +
    '<ul>' +
    '<li><strong>Booking Code:</strong> ' + escHtml(bookingCode) + '</li>' +
    '<li><strong>Nama:</strong> ' + escHtml(p.name) + '</li>' +
    '<li><strong>Email:</strong> ' + escHtml(p.email) + '</li>' +
    '<li><strong>WhatsApp:</strong> ' + escHtml(p.phone) + '</li>' +
    '<li><strong>Instansi:</strong> ' + escHtml(p.organization) + '</li>' +
    '<li><strong>Kategori:</strong> ' + escHtml(p.category) + '</li>' +
    '<li><strong>Booth:</strong> ' + escHtml(p.boothId) + '</li>' +
    '<li><strong>Session:</strong> ' + escHtml(p.session) + ' — ' + escHtml(p.time) + '</li>' +
    '</ul>';

  for (var i = 0; i < BOOKING_CONFIG.ORGANIZER_EMAILS.length; i++) {
    try {
      MailApp.sendEmail({
        to: BOOKING_CONFIG.ORGANIZER_EMAILS[i],
        subject: subject,
        htmlBody: body,
        name: BOOKING_CONFIG.EVENT_NAME + ' — Booking'
      });
    } catch (err) {
      console.error('Booking organizer email failed for ' + BOOKING_CONFIG.ORGANIZER_EMAILS[i] + ':', err);
    }
  }
}

function bookingEmailHtml(p, bookingCode) {
  var qrData = [
    'Booking Code: ' + bookingCode,
    'Name: ' + p.name,
    'Email: ' + p.email,
    'WhatsApp: ' + p.phone,
    'Organization: ' + p.organization,
    'Category: ' + p.category,
    'Booth: ' + p.boothId,
    'Session: ' + p.session,
    'Time: ' + p.time,
    'Event: ' + BOOKING_CONFIG.EVENT_NAME,
    'Date: ' + BOOKING_CONFIG.EVENT_DATE,
    'Venue: ' + BOOKING_CONFIG.EVENT_VENUE
  ].join('\n');
  var qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=12&data=' + encodeURIComponent(qrData);

  return '<!DOCTYPE html><html><head><meta charset="utf-8"></head>' +
    '<body style="margin:0;padding:0;background:#020617;font-family:system-ui,-apple-system,sans-serif;">' +
    '<table width="100%" cellpadding="0" cellspacing="0" style="background:#020617;padding:2rem 0;">' +
    '<tr><td align="center"><table width="560" cellpadding="0" cellspacing="0" style="background:#0f172a;border-radius:16px;border:1px solid rgba(255,255,255,0.08);overflow:hidden;">' +
    '<tr><td style="background:linear-gradient(135deg,#0c4a6e,#0ea5e9);padding:2rem 2.5rem;">' +
    '<h1 style="margin:0;color:#fff;font-size:1.5rem;font-weight:800;">' + escHtml(BOOKING_CONFIG.EVENT_NAME) + '</h1>' +
    '<p style="margin:0.5rem 0 0;color:rgba(255,255,255,0.84);font-size:0.875rem;">Booking Booth Confirmed</p>' +
    '</td></tr>' +
    '<tr><td style="padding:2rem 2.5rem;">' +
    '<p style="margin:0 0 1rem;color:#e2e8f0;font-size:1rem;line-height:1.6;">Halo <strong style="color:#fff;">' + escHtml(p.name) + '</strong>, booking booth Anda sudah dikonfirmasi.</p>' +
    '<table width="100%" cellpadding="0" cellspacing="0" style="background:rgba(14,165,233,0.06);border:1px solid rgba(14,165,233,0.15);border-radius:12px;margin:1.5rem 0;">' +
    '<tr><td style="padding:1.25rem 1.5rem;">' +
    '<p style="margin:0 0 0.5rem;color:#38bdf8;font-size:0.75rem;font-weight:700;letter-spacing:0.1em;">DETAIL BOOKING</p>' +
    '<p style="margin:0 0 0.25rem;color:#cbd5e1;font-size:0.875rem;"><strong style="color:#e2e8f0;">Booking Code:</strong> ' + escHtml(bookingCode) + '</p>' +
    '<p style="margin:0 0 0.25rem;color:#cbd5e1;font-size:0.875rem;"><strong style="color:#e2e8f0;">Booth:</strong> ' + escHtml(p.boothId) + '</p>' +
    '<p style="margin:0 0 0.25rem;color:#cbd5e1;font-size:0.875rem;"><strong style="color:#e2e8f0;">Session:</strong> ' + escHtml(p.session) + ' — ' + escHtml(p.time) + '</p>' +
    '<p style="margin:0;color:#cbd5e1;font-size:0.875rem;"><strong style="color:#e2e8f0;">Event:</strong> ' + escHtml(BOOKING_CONFIG.EVENT_DATE) + ' — ' + escHtml(BOOKING_CONFIG.EVENT_VENUE) + '</p>' +
    '</td><td width="190" align="center" style="padding:1.25rem;"><img src="' + qrUrl + '" width="180" height="180" alt="QR Code"></td></tr></table>' +
    '<p style="margin:0;color:#94a3b8;font-size:0.875rem;line-height:1.6;">QR code berisi detail booking. Tunjukkan e-ticket ini saat registrasi ulang di venue.</p>' +
    '</td></tr></table></td></tr></table></body></html>';
}

function sanitiseForSheet(val) {
  if (typeof val !== 'string') return val;
  var first = val.charAt(0);
  if (first === '=' || first === '+' || first === '-' || first === '@') {
    return "'" + val;
  }
  return val;
}

function jsonOk(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function jsonError(message, code) {
  return ContentService
    .createTextOutput(JSON.stringify({ success: false, error: message, code: code }))
    .setMimeType(ContentService.MimeType.JSON);
}

function publicError(message, code) {
  var err = new Error(message);
  err.isPublic = true;
  err.code = code || 400;
  return err;
}

function escHtml(s) {
  if (typeof s !== 'string') return '';
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
