/**
 * Om Muruga Enterprises - enquiry receiver.
 * Bound to a Google Sheet (Extensions > Apps Script). Each website enquiry
 * becomes a row in the "Enquiries" sheet, and an email alert is sent.
 */
const NOTIFY_EMAIL = 'ommurugaeps057@gmail.com';
const SHEET_NAME = 'Enquiries';
// Dashboard login
const ADMIN_EMAIL = 'ommurugaeps057@gmail.com';
const ADMIN_PASSWORD = 'ommuruga';
const HEADERS = ['Received', 'Name', 'Phone', 'Material', 'Requirement', 'Status'];

function doPost(e) {
  try {
    const p = e.parameter;
    if (p.action) return api_(p);   // dashboard calls from ommuruga.net/admin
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

function doGet(e) {
  // open  <web app url>?page=dashboard  to get the login page
  if (e && e.parameter && e.parameter.page === 'dashboard') {
    return HtmlService.createHtmlOutput(DASHBOARD_HTML).setTitle('Om Muruga - Enquiries')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }
  return json_({ ok: true, service: 'enquiry' });
}

// ---------- JSON API used by the dashboard page on ommuruga.net/admin ----------
function api_(p) {
  try {
    switch (p.action) {
      case 'login':  return json_({ ok: true, token: login(p.email || '', p.password || '') });
      case 'list':   return json_({ ok: true, rows: getEnquiries(p.token) });
      case 'status': setStatus(p.token, Number(p.row), p.status); return json_({ ok: true });
      case 'logout': logout(p.token); return json_({ ok: true });
      default:       return json_({ ok: false, error: 'Unknown action' });
    }
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err).replace(/^Error: /, '') });
  }
}

// ---------- Login / session ----------
function login(email, password) {
  const cache = CacheService.getScriptCache();
  const fails = Number(cache.get('fails') || 0);
  if (fails >= 5) throw new Error('Too many attempts. Try again in 15 minutes.');
  if (String(email).trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() && password === ADMIN_PASSWORD) {
    const token = Utilities.getUuid() + Utilities.getUuid();
    cache.put('t_' + token, '1', 21600); // 6 hours
    cache.remove('fails');
    return token;
  }
  cache.put('fails', String(fails + 1), 900);
  throw new Error('Wrong email or password');
}

function authOk_(token) { return !!token && CacheService.getScriptCache().get('t_' + token) === '1'; }

function logout(token) { CacheService.getScriptCache().remove('t_' + token); }

// called from the dashboard page via google.script.run
function getEnquiries(key) {
  if (!authOk_(key)) throw new Error('Session expired. Please log in again.');
  const sh = getSheet_(), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, HEADERS.length).getValues().map(function (r, i) {
    return { row: i + 2, received: Utilities.formatDate(new Date(r[0]), Session.getScriptTimeZone(), 'dd MMM yyyy, hh:mm a'),
      name: r[1], phone: String(r[2]).replace(/^'/, ''), material: r[3], message: r[4], status: r[5] || 'New' };
  }).reverse();
}

function setStatus(key, row, status) {
  if (!authOk_(key)) throw new Error('Session expired. Please log in again.');
  if (['New', 'Contacted', 'Closed'].indexOf(status) < 0) throw new Error('Bad status');
  getSheet_().getRange(row, HEADERS.indexOf('Status') + 1).setValue(status);
  return true;
}

const DASHBOARD_HTML = `<!DOCTYPE html><html><head><base target="_top"><style>
*{box-sizing:border-box}body{margin:0;font-family:Segoe UI,Arial,sans-serif;background:#12151a;color:#e8e8e8}
header{padding:18px 24px;background:#1b2027;border-bottom:3px solid #f5a623;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
h1{margin:0;font-size:1.3rem;flex:1;color:#fff}
.stats{display:flex;gap:12px;padding:16px 24px;flex-wrap:wrap}.stat{background:#1b2027;padding:12px 20px;border-radius:8px;border-left:4px solid #f5a623}
.stat b{display:block;font-size:1.6rem}.stat span{font-size:.8rem;color:#999;text-transform:uppercase}
.bar{padding:0 24px 12px;display:flex;gap:10px;flex-wrap:wrap}
input,select,button{padding:9px 12px;border-radius:6px;border:1px solid #333;background:#1b2027;color:#eee;font-size:.95rem}
button{cursor:pointer;background:#f5a623;color:#111;border:0;font-weight:600}
#list{padding:0 24px 30px;display:grid;gap:12px}
.card{background:#1b2027;border-radius:8px;padding:16px;border-left:4px solid #f5a623}
.card.Contacted{border-color:#4aa3ff}.card.Closed{border-color:#555;opacity:.7}
.top{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px}
.name{font-weight:700;font-size:1.05rem}.meta{color:#999;font-size:.85rem}
.tag{background:#2a313b;padding:2px 10px;border-radius:12px;font-size:.8rem;margin-left:6px}
.msg{white-space:pre-wrap;margin:8px 0 12px;line-height:1.45}a{color:#f5a623}
.empty{padding:40px;text-align:center;color:#888}
#login{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
#login form{background:#1b2027;padding:34px;border-radius:10px;border-top:4px solid #f5a623;display:grid;gap:14px;width:100%;max-width:360px}
#login h2{margin:0;color:#fff}#login p{margin:0;color:#999}#lerr{color:#ff6b6b;min-height:1.2em;font-size:.9rem}
</style></head><body>
<div id="login"><form onsubmit="return doLogin()"><h2>Om Muruga Enterprises</h2><p>Enquiry dashboard login</p>
<input id="em" type="email" placeholder="Email" required autocomplete="username"><input id="pw" type="password" placeholder="Password" required autocomplete="current-password">
<button id="lb" type="submit">Login</button><div id="lerr"></div></form></div>
<div id="app" style="display:none">
<header><h1>Om Muruga Enterprises &ndash; Enquiries</h1><button onclick="load()">Refresh</button><button onclick="doLogout()" style="background:#2a313b;color:#eee">Logout</button></header>
<div class="stats"><div class="stat"><b id="sTotal">0</b><span>Total</span></div><div class="stat"><b id="sNew">0</b><span>New</span></div>
<div class="stat"><b id="sCon">0</b><span>Contacted</span></div><div class="stat"><b id="sClo">0</b><span>Closed</span></div></div>
<div class="bar"><input id="q" placeholder="Search name, phone, material, message" size="34" oninput="render()">
<select id="f" onchange="render()"><option value="">All statuses</option><option>New</option><option>Contacted</option><option>Closed</option></select></div>
<div id="list"><div class="empty">Loading…</div></div></div>
<script>
var KEY='',DATA=[];
function doLogin(){var b=document.getElementById('lb'),e=document.getElementById('lerr');b.disabled=true;e.textContent='';
 google.script.run.withSuccessHandler(function(t){KEY=t;document.getElementById('login').style.display='none';document.getElementById('app').style.display='block';document.getElementById('pw').value='';load()})
 .withFailureHandler(function(x){b.disabled=false;e.textContent=x.message.replace(/^Error: /,'')}).login(document.getElementById('em').value,document.getElementById('pw').value);return false}
function doLogout(){google.script.run.logout(KEY);KEY='';DATA=[];document.getElementById('app').style.display='none';document.getElementById('login').style.display='flex'}
function load(){document.getElementById('list').innerHTML='<div class="empty">Loading…</div>';
 google.script.run.withSuccessHandler(function(d){DATA=d;render()}).withFailureHandler(function(e){doLogout();document.getElementById('lerr').textContent=e.message.replace(/^Error: /,'')}).getEnquiries(KEY)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function render(){
 var q=document.getElementById('q').value.toLowerCase(),f=document.getElementById('f').value;
 var c={New:0,Contacted:0,Closed:0};DATA.forEach(function(r){c[r.status]=(c[r.status]||0)+1});
 sTotal.textContent=DATA.length;sNew.textContent=c.New||0;sCon.textContent=c.Contacted||0;sClo.textContent=c.Closed||0;
 var rows=DATA.filter(function(r){return (!f||r.status===f)&&(!q||[r.name,r.phone,r.material,r.message].join(' ').toLowerCase().indexOf(q)>=0)});
 var L=document.getElementById('list');L.textContent='';
 if(!rows.length){L.appendChild(el('div','empty','No enquiries found'));return}
 rows.forEach(function(r){
  var d=el('div','card '+r.status),top=el('div','top'),l=el('div');
  l.appendChild(el('span','name',r.name));l.appendChild(el('span','tag',r.material));top.appendChild(l);top.appendChild(el('div','meta',r.received));d.appendChild(top);
  var p=el('div','meta');p.appendChild(document.createTextNode('Phone: '));var a=el('a',null,r.phone);a.href='tel:'+r.phone;p.appendChild(a);d.appendChild(p);
  d.appendChild(el('div','msg',r.message));
  var s=el('select');['New','Contacted','Closed'].forEach(function(o){var op=el('option',null,o);if(o===r.status)op.selected=true;s.appendChild(op)});
  s.onchange=function(){var v=s.value;google.script.run.withSuccessHandler(function(){r.status=v;render()}).setStatus(KEY,r.row,v)};
  d.appendChild(s);L.appendChild(d)})}
load();
</script></body></html>`;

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
