/**
 * Maa Jagdamba PG: student records, rent schedule and WhatsApp reminders.
 * Lives inside the owner's private Google Sheet (Extensions > Apps Script). See SETUP.md.
 *
 * Script Properties (Project Settings), never typed into cells or website code:
 *   API_SECRET        long random string, same as APPS_SCRIPT_SECRET on the website
 *   WA_TOKEN          WhatsApp Cloud API permanent access token
 *   WA_PHONE_ID       WhatsApp phone number ID
 *   WA_TEMPLATE       approved utility template name, e.g. rent_reminder
 *   WA_TEMPLATE_LANG  e.g. en
 *   REMINDER_OFFSETS  days relative to due date, e.g. -3,0,3
 */
var TZ = 'Asia/Kolkata';
var MAX_ATTEMPTS = 3;
var CATCH_UP_DAYS = 2; // if the trigger missed a day, still send within this window
var SHEETS = {
  students: ['Student Records', ['Student ID', 'Student Name', 'WhatsApp Number', 'PG Name', 'Room Number', 'Registration Date', 'Monthly Rent', 'Rent Due Date', 'Payment Status', 'WhatsApp Consent', 'Active']],
  schedule: ['Rent Schedule', ['Schedule ID', 'Student ID', 'Student Name', 'Due Date', 'Amount', 'Status', 'Paid On']],
  payments: ['Payment History', ['Payment ID', 'Schedule ID', 'Student ID', 'Student Name', 'Due Date', 'Amount', 'Paid On', 'Mode', 'Note']],
  logs: ['Reminder Logs', ['Log Key', 'Student ID', 'Student Name', 'Due Date', 'Offset', 'Status', 'Attempts', 'Message ID', 'Error', 'Updated At']]
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu('PG Rent')
    .addItem('1. Set up sheets', 'setup')
    .addItem('2. Turn on daily reminders', 'installTrigger')
    .addSeparator()
    .addItem('Update due dates now', 'syncNow')
    .addItem('Send due reminders now', 'runDailyReminders')
    .addToUi();
}

function setup() {
  var ss = SpreadsheetApp.getActive();
  ss.setSpreadsheetTimeZone(TZ);
  Object.keys(SHEETS).forEach(function (k) {
    var name = SHEETS[k][0], headers = SHEETS[k][1];
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#e5f2ec');
    sh.setFrozenRows(1);
    // Plain text everywhere so dates stay as yyyy-mm-dd and numbers keep their digits.
    sh.getRange(2, 1, sh.getMaxRows() - 1, headers.length).setNumberFormat('@');
  });
  var yesNo = SpreadsheetApp.newDataValidation().requireValueInList(['Yes', 'No'], true).build();
  var st = ss.getSheetByName(SHEETS.students[0]);
  st.getRange(2, 10, st.getMaxRows() - 1, 2).setDataValidation(yesNo);
  var sc = ss.getSheetByName(SHEETS.schedule[0]);
  sc.getRange(2, 6, sc.getMaxRows() - 1, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Pending', 'Paid', 'Cancelled'], true).build());
}

function installTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'runDailyReminders') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('runDailyReminders').timeBased().atHour(10).everyDays(1).inTimezone(TZ).create();
}

/* ---------- dates (all handled as yyyy-mm-dd strings) ---------- */
function pad_(n) { return (n < 10 ? '0' : '') + n; }
function today_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function toIso_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, TZ, 'yyyy-MM-dd');
  var s = String(v || '').trim(), m;
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) return valid_(+m[1], +m[2], +m[3]);
  if ((m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/))) return valid_(+m[3], +m[2], +m[1]); // dd/mm/yyyy
  return '';
}
function valid_(y, m, d) {
  var t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? y + '-' + pad_(m) + '-' + pad_(d) : '';
}
/** n months after the registration date, same day of month, clamped to the month's last day. */
function dueDate_(registered, n) {
  var p = registered.split('-').map(Number);
  var first = new Date(Date.UTC(p[0], p[1] - 1 + n, 1));
  var last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return first.getUTCFullYear() + '-' + pad_(first.getUTCMonth() + 1) + '-' + pad_(Math.min(p[2], last));
}
function addDays_(iso, n) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function pretty_(iso) {
  var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var p = iso.split('-').map(Number);
  return p[2] + ' ' + months[p[1] - 1] + ' ' + p[0];
}

/* ---------- sheet access ---------- */
function sheet_(k) {
  var sh = SpreadsheetApp.getActive().getSheetByName(SHEETS[k][0]);
  if (!sh) throw new Error('Run "Set up sheets" first.');
  return sh;
}
function read_(k) {
  var headers = SHEETS[k][1], sh = sheet_(k), last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, headers.length).getValues().map(function (row, i) {
    var o = { _row: i + 2 };
    headers.forEach(function (h, j) { o[h] = row[j] instanceof Date ? toIso_(row[j]) : String(row[j]).trim(); });
    return o;
  });
}
/** Stops text typed by anyone from being run as a spreadsheet formula. */
function safe_(v) { var s = v === undefined || v === null ? '' : String(v); return /^[=+\-@]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s) ? "'" + s : s; }
function write_(k, o) {
  var values = [SHEETS[k][1].map(function (h) { return safe_(o[h]); })];
  var sh = sheet_(k);
  if (!o._row) o._row = sh.getLastRow() + 1;
  sh.getRange(o._row, 1, 1, values[0].length).setNumberFormat('@').setValues(values);
  return o;
}
function locked_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try { return fn(); } finally { SpreadsheetApp.flush(); lock.releaseLock(); }
}

/* ---------- schedule ---------- */
function phone_(v) {
  var d = String(v || '').replace(/\D/g, '').replace(/^0+/, '');
  if (d.length === 10) d = '91' + d;
  return d.length >= 11 && d.length <= 15 ? d : '';
}
function active_(s) { return s['Active'] !== 'No'; }

/** Assigns IDs, creates each month's rent row, records payments, refreshes due date and status. */
function sync_() {
  var today = today_();
  var students = read_('students'), schedule = read_('schedule'), payments = read_('payments');
  var paidIds = {};
  payments.forEach(function (p) { paidIds[p['Schedule ID']] = true; });

  schedule.forEach(function (r) {
    if (r['Status'] !== 'Paid' || paidIds[r['Schedule ID']]) return;
    if (!r['Paid On']) { r['Paid On'] = today; write_('schedule', r); }
    write_('payments', { 'Payment ID': Utilities.getUuid(), 'Schedule ID': r['Schedule ID'], 'Student ID': r['Student ID'], 'Student Name': r['Student Name'], 'Due Date': r['Due Date'], 'Amount': r['Amount'], 'Paid On': r['Paid On'], 'Mode': r._mode || '', 'Note': r._note || '' });
    paidIds[r['Schedule ID']] = true;
  });

  students.forEach(function (s) {
    var registered = toIso_(s['Registration Date']);
    if (!s['Student Name'] || !registered) return;
    if (!s['Student ID']) s['Student ID'] = 'S-' + Utilities.getUuid().slice(0, 8);
    if (!s['Active']) s['Active'] = 'Yes';
    s['Registration Date'] = registered;
    var mine = schedule.filter(function (r) { return r['Student ID'] === s['Student ID']; });

    if (active_(s)) {
      // Create rows up to the first due date that is today or later. A resident added with an old
      // registration date starts from last month, not with years of "overdue" rent.
      var latest = mine.reduce(function (m, r) { return r['Status'] !== 'Cancelled' && r['Due Date'] > m ? r['Due Date'] : m; }, '');
      var from = latest || addDays_(today, -31);
      for (var n = 1; n <= 600 && !(latest && latest >= today); n++) {
        var due = dueDate_(registered, n);
        if (latest ? due <= latest : due < from) continue;
        var id = s['Student ID'] + '|' + due;
        if (!mine.some(function (r) { return r['Schedule ID'] === id; })) {
          var row = write_('schedule', { 'Schedule ID': id, 'Student ID': s['Student ID'], 'Student Name': s['Student Name'], 'Due Date': due, 'Amount': s['Monthly Rent'], 'Status': 'Pending' });
          mine.push(row); schedule.push(row);
        }
        if (due >= today) break;
      }
    }
    var pending = mine.filter(function (r) { return r['Status'] === 'Pending'; }).sort(function (a, b) { return a['Due Date'] < b['Due Date'] ? -1 : 1; });
    s['Rent Due Date'] = pending.length ? pending[0]['Due Date'] : '';
    s['Payment Status'] = !pending.length ? 'Paid' : pending[0]['Due Date'] < today ? 'Overdue' : pending[0]['Due Date'] === today ? 'Due today' : 'Pending';
    write_('students', s);
  });
}
function syncNow() { locked_(sync_); }

/* ---------- reminders ---------- */
function offsets_() {
  var raw = PropertiesService.getScriptProperties().getProperty('REMINDER_OFFSETS') || '-3,0,3';
  return raw.split(',').map(function (x) { return parseInt(x, 10); }).filter(function (x) { return !isNaN(x); });
}
function config_() {
  var p = PropertiesService.getScriptProperties();
  var c = { token: p.getProperty('WA_TOKEN'), phoneId: p.getProperty('WA_PHONE_ID'), template: p.getProperty('WA_TEMPLATE'), lang: p.getProperty('WA_TEMPLATE_LANG') || 'en', version: p.getProperty('WA_API_VERSION') || 'v23.0' };
  c.ready = !!(c.token && c.phoneId && c.template);
  return c;
}
function send_(c, to, params) {
  var res = UrlFetchApp.fetch('https://graph.facebook.com/' + c.version + '/' + c.phoneId + '/messages', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + c.token },
    payload: JSON.stringify({ messaging_product: 'whatsapp', to: to, type: 'template', template: { name: c.template, language: { code: c.lang }, components: [{ type: 'body', parameters: params.map(function (t) { return { type: 'text', text: t }; }) }] } })
  });
  var body = {};
  try { body = JSON.parse(res.getContentText()); } catch (e) { /* non-JSON error page */ }
  if (res.getResponseCode() >= 300 || !body.messages) throw new Error((body.error && body.error.message) || 'HTTP ' + res.getResponseCode());
  return body.messages[0].id;
}

function runDailyReminders() {
  return locked_(function () {
    sync_();
    var today = today_(), c = config_(), result = { sent: 0, failed: 0, waiting: 0 };
    var students = {};
    read_('students').forEach(function (s) { students[s['Student ID']] = s; });
    var logs = {};
    read_('logs').forEach(function (l) { logs[l['Log Key']] = l; });
    var offsets = offsets_().sort(function (a, b) { return b - a; });

    read_('schedule').forEach(function (r) {
      var s = students[r['Student ID']];
      if (r['Status'] !== 'Pending' || !s || !active_(s)) return;
      // Only the latest reminder stage that is currently due, so nobody gets two messages at once.
      var offset = offsets.filter(function (o) {
        var day = addDays_(r['Due Date'], o);
        return day <= today && today <= addDays_(day, CATCH_UP_DAYS);
      })[0];
      if (offset === undefined) return;
      var key = r['Schedule ID'] + '|' + offset;
      var log = logs[key] || { 'Log Key': key, 'Student ID': s['Student ID'], 'Student Name': s['Student Name'], 'Due Date': r['Due Date'], 'Offset': String(offset), 'Attempts': '0' };
      if (['Sent', 'Delivered', 'Read', 'Sent manually', 'Sending'].indexOf(log['Status']) !== -1) return; // duplicate prevention
      if (+log['Attempts'] >= MAX_ATTEMPTS) return;

      var to = phone_(s['WhatsApp Number']);
      var problem = !to ? 'Invalid WhatsApp number' : s['WhatsApp Consent'] !== 'Yes' ? 'No WhatsApp consent recorded' : !c.ready ? 'WhatsApp API not configured: send manually' : '';
      log['Updated At'] = new Date().toISOString();
      if (problem) {
        log['Status'] = 'Pending'; log['Error'] = problem; result.waiting++;
        logs[key] = write_('logs', log);
        return;
      }
      // Written before sending: if the script dies mid-request we do not send twice.
      log['Status'] = 'Sending'; log['Attempts'] = String(+log['Attempts'] + 1); log['Error'] = '';
      write_('logs', log); SpreadsheetApp.flush();
      try {
        log['Message ID'] = send_(c, to, [s['Student Name'], '₹' + Number(r['Amount']).toLocaleString('en-IN'), pretty_(r['Due Date'])]);
        log['Status'] = 'Sent'; result.sent++;
      } catch (e) {
        log['Status'] = 'Failed'; log['Error'] = String(e.message).slice(0, 300); result.failed++;
      }
      logs[key] = write_('logs', log);
    });
    return result;
  });
}

/* ---------- API for the website's owner dashboard (server to server only) ---------- */
function doPost(e) {
  try {
    var req = JSON.parse(e.postData.contents);
    var secret = PropertiesService.getScriptProperties().getProperty('API_SECRET');
    if (!secret || secret.length < 24 || req.secret !== secret) return json_({ ok: false, error: 'Unauthorized' });
    var fn = API_[req.action];
    if (!fn) return json_({ ok: false, error: 'Unknown action' });
    return json_({ ok: true, data: fn(req.payload || {}) });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function strip_(rows) { rows.forEach(function (r) { delete r._row; }); return rows; }

var API_ = {
  overview: function () {
    locked_(sync_);
    return {
      today: today_(), whatsappReady: config_().ready, offsets: offsets_(),
      students: strip_(read_('students').filter(function (s) { return s['Student ID'] && active_(s); })),
      schedule: strip_(read_('schedule').filter(function (r) { return r['Status'] === 'Pending'; })),
      payments: strip_(read_('payments').slice(-50).reverse()),
      logs: strip_(read_('logs').slice(-100).reverse())
    };
  },
  saveStudent: function (p) {
    var registered = toIso_(p.registered), phone = phone_(p.whatsapp), rent = Number(p.rent);
    if (!String(p.name || '').trim()) throw new Error('Student name is required.');
    if (!phone) throw new Error('Enter a valid WhatsApp number.');
    if (!registered) throw new Error('Enter a valid registration date.');
    if (!(rent > 0)) throw new Error('Monthly rent must be more than zero.');
    return locked_(function () {
      var s = p.id ? read_('students').filter(function (x) { return x['Student ID'] === p.id; })[0] : null;
      if (p.id && !s) throw new Error('Student not found.');
      s = s || { 'Student ID': 'S-' + Utilities.getUuid().slice(0, 8) };
      var dateChanged = s['Registration Date'] && toIso_(s['Registration Date']) !== registered;
      s['Student Name'] = String(p.name).trim(); s['WhatsApp Number'] = phone; s['PG Name'] = p.pg || ''; s['Room Number'] = p.room || '';
      s['Registration Date'] = registered; s['Monthly Rent'] = String(rent); s['WhatsApp Consent'] = p.consent ? 'Yes' : 'No'; s['Active'] = 'Yes';
      write_('students', s);
      // Keep unpaid, not-yet-due months in step with the new details.
      read_('schedule').forEach(function (r) {
        if (r['Student ID'] !== s['Student ID'] || r['Status'] !== 'Pending') return;
        if (dateChanged) r['Status'] = 'Cancelled';
        else { r['Student Name'] = s['Student Name']; if (r['Due Date'] >= today_()) r['Amount'] = s['Monthly Rent']; }
        write_('schedule', r);
      });
      sync_();
      return { id: s['Student ID'] };
    });
  },
  deactivateStudent: function (p) {
    return locked_(function () {
      var s = read_('students').filter(function (x) { return x['Student ID'] === p.id; })[0];
      if (!s) throw new Error('Student not found.');
      s['Active'] = 'No'; write_('students', s);
      return {};
    });
  },
  markPaid: function (p) {
    return locked_(function () {
      var r = read_('schedule').filter(function (x) { return x['Schedule ID'] === p.scheduleId; })[0];
      if (!r) throw new Error('Rent entry not found.');
      if (r['Status'] === 'Paid') return {};
      r['Status'] = 'Paid'; r['Paid On'] = today_(); write_('schedule', r);
      write_('payments', { 'Payment ID': Utilities.getUuid(), 'Schedule ID': r['Schedule ID'], 'Student ID': r['Student ID'], 'Student Name': r['Student Name'], 'Due Date': r['Due Date'], 'Amount': r['Amount'], 'Paid On': r['Paid On'], 'Mode': p.mode || '', 'Note': p.note || '' });
      sync_();
      return {};
    });
  },
  logManualReminder: function (p) {
    return locked_(function () {
      var r = read_('schedule').filter(function (x) { return x['Schedule ID'] === p.scheduleId; })[0];
      if (!r) throw new Error('Rent entry not found.');
      // Reuse the waiting automatic entry for this month so it is not sent again.
      var open = read_('logs').filter(function (l) { return l['Log Key'].indexOf(r['Schedule ID'] + '|') === 0 && (l['Status'] === 'Pending' || l['Status'] === 'Failed'); })[0];
      var log = open || { 'Log Key': r['Schedule ID'] + '|manual|' + new Date().getTime(), 'Student ID': r['Student ID'], 'Student Name': r['Student Name'], 'Due Date': r['Due Date'], 'Offset': 'manual', 'Attempts': '0' };
      log['Status'] = 'Sent manually'; log['Error'] = ''; log['Updated At'] = new Date().toISOString();
      write_('logs', log);
      return {};
    });
  },
  runReminders: function () { return runDailyReminders(); },
  deliveryStatus: function (p) {
    return locked_(function () {
      var rank = { Sent: 1, Delivered: 2, Read: 3, Failed: 4 };
      var logs = read_('logs');
      (p.statuses || []).forEach(function (u) {
        var status = { sent: 'Sent', delivered: 'Delivered', read: 'Read', failed: 'Failed' }[u.status];
        var log = logs.filter(function (l) { return l['Message ID'] && l['Message ID'] === u.messageId; })[0];
        if (!status || !log || rank[status] <= (rank[log['Status']] || 0)) return;
        log['Status'] = status; log['Error'] = u.error || ''; log['Updated At'] = new Date().toISOString();
        write_('logs', log);
      });
      return {};
    });
  }
};
