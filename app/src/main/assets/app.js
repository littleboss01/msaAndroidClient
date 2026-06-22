const dict = {
  zh: {
    server: '服务器', account: '账号', password: '密码', login: '登录',
    records: '开卡记录', refresh: '刷新', searchSim: '搜索SIM',
    allType: '全部类型', allState: '全部状态', pending: '待处理',
    processing: '处理中', success: '成功', failed: '失败',
    scanTitle: '扫码提交SIM', back: '返回', manual: '手动输入',
    simPlaceholder: 'ICCID号码', submit: '提交开通', language: '语言设置',
    logout: '退出登录', tabHome: '首页', tabScan: '扫码',
    tabRecords: '记录', tabProfile: '我的'
  },
  en: {
    server: 'Server', account: 'Account', password: 'Password', login: 'Login',
    records: 'SIM Record', refresh: 'Refresh', searchSim: 'Search SIM',
    allType: 'All Type', allState: 'All State', pending: 'Pending',
    processing: 'Processing', success: 'Success', failed: 'Failed',
    scanTitle: 'Scan & Submit SIM', back: 'Back', manual: 'Manual Entry',
    simPlaceholder: 'ICCID No.', submit: 'Submit Activation', language: 'Language',
    logout: 'Logout', tabHome: 'Home', tabScan: 'Scan',
    tabRecords: 'Records', tabProfile: 'Profile'
  },
  ms: {
    server: 'Pelayan', account: 'Akaun', password: 'Kata laluan', login: 'Log masuk',
    records: 'Rekod SIM', refresh: 'Segar semula', searchSim: 'Cari SIM',
    allType: 'Semua Jenis', allState: 'Semua Status', pending: 'Menunggu',
    processing: 'Diproses', success: 'Berjaya', failed: 'Gagal',
    scanTitle: 'Imbas & Hantar SIM', back: 'Kembali', manual: 'Masuk manual',
    simPlaceholder: 'No. ICCID', submit: 'Hantar Aktif', language: 'Bahasa',
    logout: 'Log keluar', tabHome: 'Utama', tabScan: 'Imbas',
    tabRecords: 'Rekod', tabProfile: 'Profil'
  }
};

const state = {
  token: localStorage.getItem('token') || '',
  server: localStorage.getItem('server') || '',
  lang: localStorage.getItem('lang') || getNativeLang(),
  stream: null,
  scanning: false,
  lastBarcode: '',
  submitting: false
};

function getNativeLang() {
  try {
    if (window.AndroidBridge) return window.AndroidBridge.getLanguage() || 'en';
  } catch (err) {}
  const lang = navigator.language || 'en';
  if (lang.startsWith('zh')) return 'zh';
  if (lang.startsWith('ms')) return 'ms';
  return 'en';
}

function t(key) {
  return (dict[state.lang] || dict.en)[key] || dict.en[key] || key;
}

function el(id) {
  return document.getElementById(id);
}

function setText(id, text) {
  const item = el(id);
  if (item) item.textContent = text;
}

function applyLang() {
  document.querySelectorAll('[data-i18n]').forEach(item => {
    item.textContent = t(item.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(item => {
    item.placeholder = t(item.dataset.i18nPlaceholder);
  });
  el('languageSelect').value = state.lang;
}

function showPage(name) {
  document.querySelectorAll('.page').forEach(page => {
    page.classList.toggle('active', page.dataset.page === name);
  });
  document.querySelectorAll('.tabs button').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.nav === name);
  });
  if (name === 'scan') startCamera();
  if (name !== 'scan') stopCamera();
  if (name === 'records') loadRecords();
}

async function api(path, options = {}) {
  const base = normalizeServer(state.server);
  const headers = { 'Content-Type': 'application/json' };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  const res = await fetch(`${base}${path}`, { ...options, headers });
  const data = await readJson(res);
  if (data.code !== 0) throw new Error(data.msg || 'Request failed');
  return data.data;
}

function normalizeServer(value) {
  let server = String(value || '').trim();
  if (!server.startsWith('http://') && !server.startsWith('https://')) {
    server = `http://${server}`;
  }
  return server.endsWith('/') ? server.slice(0, -1) : server;
}

async function readJson(res) {
  try {
    return await res.json();
  } catch (err) {
    return { code: -1, msg: `HTTP ${res.status}` };
  }
}

async function login() {
  state.server = el('serverUrl').value.trim();
  const user = el('loginUser').value.trim();
  const password = el('loginPassword').value;
  if (!state.server || !user || !password) return setText('loginMsg', 'Missing fields');
  try {
    const data = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ user, password })
    });
    state.token = data.token;
    state.server = normalizeServer(state.server);
    localStorage.setItem('token', state.token);
    localStorage.setItem('server', state.server);
    await loadMe();
    showPage('records');
  } catch (err) {
    setText('loginMsg', err.message);
  }
}

async function loadMe() {
  try {
    const me = await api('/api/mobile/me');
    setText('accountText', me.user || '');
    setText('profileName', me.user || '-');
    setText('profileAccount', me.account || '-');
  } catch (err) {}
}

function queryString(params) {
  const list = [];
  Object.keys(params).forEach(key => {
    if (params[key] !== '') list.push(`${key}=${encodeURIComponent(params[key])}`);
  });
  return list.length ? `?${list.join('&')}` : '';
}

async function loadRecords() {
  if (!state.token) return;
  const params = {
    page: 1,
    page_size: 50,
    sim: el('filterSim').value.trim(),
    type: el('filterType').value,
    state: el('filterState').value,
    date_start: el('dateStart').value,
    date_end: el('dateEnd').value
  };
  try {
    const data = await api(`/api/mobile/records${queryString(params)}`);
    renderRecords(data.list || []);
  } catch (err) {
    renderRecords([]);
  }
}

function renderRecords(list) {
  const box = el('recordList');
  box.innerHTML = '';
  list.forEach(item => {
    const card = document.createElement('article');
    card.className = 'record-card';
    card.innerHTML = recordHtml(item);
    box.appendChild(card);
  });
}

function recordHtml(item) {
  const badgeClass = item.state === 3 ? 'fail' : item.state < 2 ? 'work' : '';
  return `
    <div class="record-head">
      <h3>${escapeHtml(item.sim || '')}</h3>
      <span class="badge ${badgeClass}">${escapeHtml(item.state_text || '')}</span>
    </div>
    <p>${escapeHtml(item.account || '')} · ${escapeHtml(item.product || '')}</p>
    <p>${escapeHtml(item.isp || '')} · ${escapeHtml(item.createtime || '')}</p>
    <p>${escapeHtml(item.tips || '')}</p>
  `;
}

function escapeHtml(text) {
  return String(text).split('&').join('&amp;')
    .split('<').join('&lt;')
    .split('>').join('&gt;')
    .split('"').join('&quot;');
}

async function startCamera() {
  if (state.stream || state.scanning) return;
  if (window.AndroidBridge && !window.AndroidBridge.hasCameraPermission()) {
    window.AndroidBridge.requestCamera();
    return;
  }
  try {
    state.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    el('camera').srcObject = state.stream;
    await el('camera').play();
    state.scanning = true;
    scanLoop();
  } catch (err) {
    setText('scanMsg', err.message);
  }
}

function stopCamera() {
  state.scanning = false;
  if (!state.stream) return;
  state.stream.getTracks().forEach(track => track.stop());
  state.stream = null;
}

async function scanLoop() {
  if (!state.scanning) return;
  if (!('BarcodeDetector' in window)) {
    setText('scanMsg', 'BarcodeDetector unavailable');
    return;
  }
  const detector = new BarcodeDetector({ formats: ['qr_code', 'code_128', 'ean_13'] });
  try {
    const codes = await detector.detect(el('camera'));
    if (codes.length > 0) {
      const value = codes[0].rawValue || '';
      el('manualSim').value = value;
      if (value && value !== state.lastBarcode) {
        state.lastBarcode = value;
        speak('submit');
      }
    }
  } catch (err) {}
  setTimeout(scanLoop, 700);
}

async function submitActivation() {
  if (state.submitting) return;
  const sim = el('manualSim').value.trim();
  if (!sim) return setText('scanMsg', t('simPlaceholder'));
  state.submitting = true;
  el('submitBtn').disabled = true;
  try {
    await api('/api/mobile/activate', {
      method: 'POST',
      body: JSON.stringify({ sim })
    });
    setText('scanMsg', t('success'));
    speak('success');
    el('manualSim').value = '';
    showPage('records');
  } catch (err) {
    setText('scanMsg', err.message);
    speak('failed');
  } finally {
    state.submitting = false;
    el('submitBtn').disabled = false;
  }
}

function speak(key) {
  if (!window.speechSynthesis) return;
  const msg = new SpeechSynthesisUtterance(t(key));
  msg.lang = state.lang === 'zh' ? 'zh-CN' : state.lang === 'ms' ? 'ms-MY' : 'en-US';
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(msg);
}

function logout() {
  localStorage.removeItem('token');
  state.token = '';
  stopCamera();
  showPage('login');
}

function bindEvents() {
  el('loginBtn').addEventListener('click', login);
  el('submitBtn').addEventListener('click', submitActivation);
  el('logoutBtn').addEventListener('click', logout);
  document.querySelector('[data-action="refresh"]').addEventListener('click', loadRecords);
  document.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => showPage(btn.dataset.nav));
  });
  ['filterSim', 'filterType', 'filterState', 'dateStart', 'dateEnd'].forEach(id => {
    el(id).addEventListener('change', loadRecords);
  });
  el('filterSim').addEventListener('input', loadRecords);
  el('languageSelect').addEventListener('change', event => {
    state.lang = event.target.value || 'en';
    localStorage.setItem('lang', state.lang);
    applyLang();
  });
}

window.MobileNative = {
  onCameraGranted() {
    startCamera();
  }
};

el('serverUrl').value = state.server;
bindEvents();
applyLang();
if (state.token && state.server) {
  loadMe();
  showPage('records');
} else {
  showPage('login');
}
