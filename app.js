(function(){
'use strict';

/* ================= STATE ================= */
var LS_PROFILE = 'gitam_profile';
var LS_AUTH = 'gitam_auth';
var profile = null;
try { profile = JSON.parse(localStorage.getItem(LS_PROFILE) || 'null'); } catch(e){ profile = null; }
var authed = localStorage.getItem(LS_AUTH) === '1';
var capCode = '';
var pendingPhoto = null;
var setupMode = 'first';
var currentHash = '#login';

var DEFAULT_AVATAR = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#D7DBE0"/><circle cx="48" cy="37" r="16" fill="#F1F3F5"/><path d="M48 57c-17 0-28 9.5-28 21v18h56V78c0-11.5-11-21-28-21z" fill="#F1F3F5"/></svg>');

var MENTOR = 'Sravana Kumar Balli - 9492627421';

var COURSES = [
  { t:'Intermediate Coding-II', c:'24CSEN1081', col:'#9E2A3B' },
  { t:'Critical Thinking For Engineers and Scientists', c:'24CSEN3322', col:'#2874A6' },
  { t:'Semiconductor Fabrication Principles', c:'24EECE2101', col:'#343A7D' },
  { t:'Computer Organization and Design', c:'24EECE3051', col:'#2874A6' },
  { t:'Digital Signal Processing', c:'24EECE3071', col:'#237A57' },
  { t:'Digital Signal Processing Lab', c:'24EECE3071P', col:'#6C2E6B' },
  { t:'Digital VLSI Design', c:'24EECE4141', col:'#B83B28' },
  { t:'Digital VLSI Design Lab', c:'24EECE4141P', col:'#B83B28' },
  { t:'Digital VLSI Testing', c:'24EECE4181', col:'#3E7B27' },
  { t:'Placement Preparation and Professional Readiness', c:'GCGC1031', col:'#B85D19' },
  { t:'Fundamentals of Project Management', c:'MECH2311', col:'#9C6B28' }
];

var TILES = [
  { l:'Enroll MAC Address',          bg:'#FDF8EE', ic:'ic-desc',        c:'#F0862C', t:'#92400E' },
  { l:'Helpdesk',                    bg:'#EEF0FA', ic:'ic-help',        c:'#2743AE', t:'#1E3A8A' },
  { l:'Mental Health Support',       bg:'#EEF2FF', ic:'ic-medbook',     c:'#3730A3', t:'#312E81' },
  { l:'My dashboard',                bg:'#F3F4F6', ic:'ic-grid4',       c:'#374151', t:'#374151' },
  { l:"What's new",                  bg:'#F3F4F6', ic:'ic-article',     c:'#374151', t:'#374151' },
  { l:'Profile',                     bg:'#F9EEFA', ic:'ic-person-fill', c:'#8E24AA', t:'#7E22CE', act:'#profile' },
  { l:'Attendance',                  bg:'#FEF9EC', ic:'ic-checkbox',    c:'#E9A23B', t:'#B45309' },
  { l:'Time table',                  bg:'#FEF9EC', ic:'ic-calgrid',     c:'#E28A2B', t:'#B45309' },
  { l:'Courses (G-Learn)',           bg:'#EEF0FA', ic:'ic-booksplit',   c:'#2743AE', t:'#1E3A8A', act:'#glearn' },
  { l:'Bring your buddies',          bg:'#EDF9EE', ic:'ic-chatbang',    c:'#2E9E44', t:'#15803D' },
  { l:'Asraya (CT3)',                bg:'#F3F4F6', ic:'ic-grid4',       c:'#374151', t:'#374151' },
  { l:'Course structure',            bg:'#EDF9EE', ic:'ic-openbook',    c:'#2E9E44', t:'#15803D' },
  { l:'Scholarship',                 bg:'#F9EEFA', ic:'ic-school',      c:'#8E24AA', t:'#7E22CE' },
  { l:'Academic track',              bg:'#EBF9F5', ic:'ic-trend',       c:'#14919B', t:'#0F766E' },
  { l:'Online grade card',           bg:'#EEF0FA', ic:'ic-gradedoc',    c:'#2743AE', t:'#1E3A8A' },
  { l:'Fee',                         bg:'#FCE8E6', ic:'ic-bills',       c:'#177E70', t:'#9A3412' },
  { l:'Apply for Examinations',      bg:'#F9EEFA', ic:'ic-doclines',    c:'#8E24AA', t:'#7E22CE' },
  { l:'Apply for Certificate',       bg:'#F9EEFA', ic:'ic-doclines',    c:'#8E24AA', t:'#7E22CE' },
  { l:'Admission',                   bg:'#F9EEFA', ic:'ic-badgefill',   c:'#B013BB', t:'#A21CAF' },
  { l:'Notice board',                bg:'#EDF9EE', ic:'ic-easel',       c:'#2E9E44', t:'#15803D' },
  { l:'Disciplinary info',           bg:'#FDF4EC', ic:'ic-infobox',     c:'#C2410C', t:'#9A3412' },
  { l:'Mentor details',              bg:'#F9EEFA', ic:'ic-contactbook', c:'#8E24AA', t:'#7E22CE' },
  { l:'Hall ticket',                 bg:'#EEF0FA', ic:'ic-ticket',      c:'#2743AE', t:'#1E3A8A' },
  { l:'Circulars',                   bg:'#F9EEFA', ic:'ic-medal',       c:'#C018C4', t:'#A21CAF' },
  { l:'Feedback',                    bg:'#EDF9EE', ic:'ic-fbbox',       c:'#2E9E44', t:'#15803D' },
  { l:'News & Events',               bg:'#EBF9F5', ic:'ic-doclines',    c:'#14919B', t:'#0F766E' },
  { l:'Course registration',         bg:'#EBF9F5', ic:'ic-formdoc',     c:'#14919B', t:'#0F766E' },
  { l:'Events',                      bg:'#FEF9EC', ic:'ic-event',       c:'#F0862C', t:'#B45309' },
  { l:'ATS',                         bg:'#F3F4F6', ic:'ic-browser',     c:'#374151', t:'#374151' },
  { l:'Apply for Summer term',       bg:'#F9EEFA', ic:'ic-doclines',    c:'#8E24AA', t:'#7E22CE' },
  { l:'G-security vehicle pass',     bg:'#F9EEFA', ic:'ic-pass',        c:'#8E24AA', t:'#7E22CE' },
  { l:'IT policies',                 bg:'#EEF0FA', ic:'ic-pdoor',       c:'#2743AE', t:'#1E3A8A' }
];

function $(id){ return document.getElementById(id); }

/* ================= CAPTCHA ================= */
function genCaptcha(){
  var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  capCode = '';
  for (var i = 0; i < 5; i++) capCode += chars.charAt(Math.floor(Math.random() * chars.length));
  drawCaptcha();
}
function drawCaptcha(){
  var cv = $('captcha-canvas');
  var ctx = cv.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, 320, 96);
  ctx.fillStyle = '#D8D8D5';
  ctx.fillRect(0, 0, 320, 96);
  var speckCols = ['#8B8B88', '#5F5F5C', '#A9A9A6', '#4A4A47', '#BFBFBC', '#3A3A38'];
  for (var i = 0; i < 1400; i++){
    ctx.fillStyle = speckCols[Math.floor(Math.random() * speckCols.length)];
    ctx.globalAlpha = 0.22 + Math.random() * 0.55;
    var s = Math.random() < 0.85 ? 1.6 : 2.6;
    ctx.fillRect(Math.random() * 320, Math.random() * 96, s, s);
  }
  ctx.globalAlpha = 1;
  var cols = ['#7A1010', '#8B0000', '#6E0F0F', '#9B1B1B', '#610B0B'];
  for (var j = 0; j < 5; j++){
    ctx.save();
    var x = 50 + j * 56 + (Math.random() * 8 - 4);
    var y = 58 + (Math.random() * 12 - 6);
    ctx.translate(x, y);
    ctx.rotate((Math.random() * 22 - 11) * Math.PI / 180);
    ctx.font = 'bold 52px Arial, sans-serif';
    ctx.fillStyle = cols[j % cols.length];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(capCode.charAt(j), 0, 0);
    ctx.restore();
  }
  cv.setAttribute('aria-label', capCode);
}

/* ================= ROUTING (history + hash) ================= */
var depth = 1;
try { depth = Math.max(1, parseInt(sessionStorage.getItem('gd') || '1', 10) || 1); } catch(e){ depth = 1; }
function saveDepth(){ try { sessionStorage.setItem('gd', String(depth)); } catch(e){} }

function pushNav(hash){
  if (hash !== '#login' && !authed) hash = '#login';
  depth++;
  saveDepth();
  history.pushState({ app: 1, d: depth }, '', hash);
  render(hash);
}
function smartBack(fallback){
  if (depth > 1) { history.back(); }
  else { pushNav(fallback); }
}
window.addEventListener('popstate', function(e){
  var h = location.hash || '#login';
  var isAppRoute = ['#login', '#home', '#profile', '#glearn'].indexOf(h) !== -1;
  if (e.state && e.state.app){
    depth = e.state.d;
    saveDepth();
    render(h);
  } else if (isAppRoute){
    /* Entry created outside pushState (e.g. address-bar hash edit): adopt it */
    depth = 1;
    saveDepth();
    history.replaceState({ app: 1, d: 1 }, '', h);
    render(h);
  } else {
    /* Popped past our first entry: re-anchor inside the app, never exit */
    depth = 1;
    saveDepth();
    history.replaceState({ app: 1, d: 1 }, '', '#login');
    history.pushState({ app: 1, d: 1 }, '', '#login');
    render('#login');
  }
});

function initialScreen(){
  var h = location.hash;
  if (!h || h === '#' || ['#login', '#home', '#profile', '#glearn'].indexOf(h) === -1) h = '#login';
  if (h !== '#login' && !authed) h = '#login';
  return h;
}

function render(hash){
  if (hash !== '#login' && !authed) hash = '#login';
  currentHash = hash;
  var id = 'screen-' + hash.slice(1);
  var screens = document.querySelectorAll('.screen');
  for (var i = 0; i < screens.length; i++) screens[i].classList.remove('active');
  var el = $(id);
  if (el) el.classList.add('active');
  window.scrollTo(0, 0);
  if (hash === '#home') renderHome();
  else if (hash === '#profile') renderProfile();
  else if (hash === '#glearn') renderGlearn();
}

/* ================= RENDER SCREENS ================= */
function renderHome(){
  var a = $('home-avatar');
  a.src = (profile && profile.photo) ? profile.photo : DEFAULT_AVATAR;
}
function renderProfile(){
  var f = (profile && profile.fields) || {};
  var els = document.querySelectorAll('#screen-profile [data-k]');
  for (var i = 0; i < els.length; i++){
    var k = els[i].getAttribute('data-k');
    els[i].value = f[k] || '';
  }
  $('profile-avatar').src = (profile && profile.photo) ? profile.photo : DEFAULT_AVATAR;
}
function renderGlearn(){
  var f = (profile && profile.fields) || {};
  $('gl-photo').src = (profile && profile.photo) ? profile.photo : DEFAULT_AVATAR;
  var nameReg = [f.fullname, f.regno].filter(Boolean).join(' - ');
  $('gl-name').textContent = nameReg;
  $('gl-school').textContent = 'GITAM School of Core Engineering, Visakhapatnam';
  $('gl-email').textContent = f.email || '';
  $('gl-ug').textContent = ['BTECH', f.program].filter(Boolean).join(' - ');
  $('gl-batch').textContent = f.batch || '';
  $('gl-semsec').textContent = '6 / A / Day Scholar';
  $('gl-mentor').textContent = MENTOR;
  buildCourses('6');
}
function buildCourses(sem){
  var wrap = $('gl-courses');
  wrap.innerHTML = '';
  for (var i = 0; i < COURSES.length; i++){
    var cs = COURSES[i];
    var card = document.createElement('div');
    card.className = 'course-card';
    var head = document.createElement('div');
    head.className = 'course-head';
    head.style.backgroundColor = cs.col;
    var title = document.createElement('div');
    title.className = 'course-title';
    title.textContent = cs.t;
    var code = document.createElement('div');
    code.className = 'course-code';
    code.textContent = cs.c;
    head.appendChild(title);
    head.appendChild(code);
    var foot = document.createElement('div');
    foot.className = 'course-foot';
    foot.style.color = cs.col;
    foot.textContent = 'Course completion : 0 %\u00A0 Semester : ' + sem;
    card.appendChild(head);
    card.appendChild(foot);
    wrap.appendChild(card);
  }
}

/* ================= HOME TILES ================= */
function buildTiles(){
  var grid = $('tile-grid');
  for (var i = 0; i < TILES.length; i++){
    (function(t){
      var d = document.createElement('div');
      d.className = 'tile' + (t.act ? ' clickable' : '');
      d.style.background = t.bg;
      var ic = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      ic.setAttribute('viewBox', '0 0 24 24');
      ic.setAttribute('class', 't-ic');
      ic.style.color = t.c;
      var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', '#' + t.ic);
      ic.appendChild(use);
      var lb = document.createElement('div');
      lb.className = 't-lb';
      lb.style.color = t.t;
      lb.textContent = t.l;
      d.appendChild(ic);
      d.appendChild(lb);
      if (t.act) d.addEventListener('click', function(){ pushNav(t.act); });
      grid.appendChild(d);
    })(TILES[i]);
  }
}

/* ================= LOGIN ================= */
function wireLogin(){
  var form = $('login-form');
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var u = $('login-user').value.trim();
    var p = $('login-pass').value;
    var c = $('captcha-input').value;
    var err = '';
    var f = (profile && profile.fields) || {};
    if (!u) err = 'Please enter User ID';
    else if (!p) err = 'Please enter Password';
    else if (!c) err = 'Please enter the captcha code';
    else if (c !== capCode) err = 'Invalid captcha. Please try again';
    else if ((f.userId && u !== f.userId) || (f.password && p !== f.password)) err = 'Invalid User ID or Password';
    if (err){
      $('login-error').textContent = err;
      genCaptcha();
      $('captcha-input').value = '';
      return;
    }
    localStorage.setItem(LS_AUTH, '1');
    authed = true;
    $('login-error').textContent = '';
    $('login-user').value = '';
    $('login-pass').value = '';
    $('captcha-input').value = '';
    genCaptcha();
    pushNav('#home');
  });
  $('captcha-canvas').addEventListener('click', genCaptcha);
}

/* ================= SETUP / EDIT MODAL ================= */
function openSetup(mode){
  setupMode = mode;
  pendingPhoto = null;
  var f = (profile && profile.fields) || {};
  var inputs = document.querySelectorAll('#setup-modal [data-f]');
  for (var i = 0; i < inputs.length; i++){
    inputs[i].value = f[inputs[i].getAttribute('data-f')] || '';
  }
  if (profile && profile.photo){
    $('photo-preview').src = profile.photo;
    $('photo-ring').classList.add('has');
  } else {
    $('photo-preview').src = '';
    $('photo-ring').classList.remove('has');
  }
  $('setup-close').style.display = mode === 'edit' ? 'block' : 'none';
  $('setup-cancel').classList.toggle('hidden', mode !== 'edit');
  $('setup-title').textContent = mode === 'edit' ? 'Update profile' : 'Student profile setup';
  updateSaveState();
  $('setup-modal').classList.add('open');
}
function closeSetup(){
  $('setup-modal').classList.remove('open');
}
function updateSaveState(){
  var has = !!(pendingPhoto || (profile && profile.photo));
  $('setup-save').disabled = !has;
  $('photo-req').style.visibility = has ? 'hidden' : 'visible';
}
function handlePhotoFile(file){
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function(){
    var img = new Image();
    img.onload = function(){
      var M = 360;
      var w = img.width, h = img.height;
      var s = Math.min(1, M / Math.max(w, h));
      w = Math.max(1, Math.round(w * s));
      h = Math.max(1, Math.round(h * s));
      var cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      cv.getContext('2d').drawImage(img, 0, 0, w, h);
      pendingPhoto = cv.toDataURL('image/jpeg', 0.85);
      $('photo-preview').src = pendingPhoto;
      $('photo-ring').classList.add('has');
      updateSaveState();
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}
function saveSetup(){
  if (!(pendingPhoto || (profile && profile.photo))) return;
  var fields = {};
  var inputs = document.querySelectorAll('#setup-modal [data-f]');
  for (var i = 0; i < inputs.length; i++){
    fields[inputs[i].getAttribute('data-f')] = inputs[i].value.trim();
  }
  profile = { photo: pendingPhoto || profile.photo, fields: fields };
  localStorage.setItem(LS_PROFILE, JSON.stringify(profile));
  pendingPhoto = null;
  closeSetup();
  render(location.hash || '#login');
}
function wireSetup(){
  $('photo-ring').addEventListener('click', function(){ $('photo-input').click(); });
  $('photo-input').addEventListener('change', function(e){
    if (e.target.files && e.target.files[0]) handlePhotoFile(e.target.files[0]);
    e.target.value = '';
  });
  $('setup-save').addEventListener('click', saveSetup);
  $('setup-cancel').addEventListener('click', closeSetup);
  $('setup-close').addEventListener('click', closeSetup);
}

/* ================= WIRING ================= */
function wireNav(){
  $('profile-back').addEventListener('click', function(){ smartBack('#home'); });
  $('gl-menu').addEventListener('click', function(){ smartBack('#home'); });
  $('gl-logout').addEventListener('click', function(){
    localStorage.removeItem(LS_AUTH);
    authed = false;
    depth = 1;
    saveDepth();
    history.replaceState({ app: 1, d: 1 }, '', '#login');
    history.pushState({ app: 1, d: 1 }, '', '#login');
    render('#login');
  });
  $('update-btn').addEventListener('click', function(){ openSetup('edit'); });

  /* Triple-click the G-Student header logo opens the edit modal */
  var clicks = 0, timer = null;
  $('home-logo').addEventListener('click', function(){
    clicks++;
    if (timer) clearTimeout(timer);
    if (clicks >= 3){ clicks = 0; openSetup('edit'); }
    else timer = setTimeout(function(){ clicks = 0; }, 700);
  });
}

/* ================= INIT ================= */
function init(){
  buildTiles();
  wireLogin();
  wireSetup();
  wireNav();
  genCaptcha();

  var h = initialScreen();
  if (h !== location.hash){
    history.replaceState({ app: 1, d: depth }, '', h);
  } else {
    history.replaceState({ app: 1, d: depth }, '');
  }
  /* Sentinel entry so a back-swipe never exits the web app prematurely */
  history.pushState({ app: 1, d: depth }, '', h);
  render(h);

  /* One-time setup on first launch (no profile saved yet) */
  if (!profile) openSetup('first');
}

if (document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
})();
