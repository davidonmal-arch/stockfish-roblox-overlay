// Stockfish Overlay — страница ключей.
// keys.json лежит рядом; состояние "занят/свободен" хранится в localStorage
// (простая версия без бэкенда: ключ выдаётся один раз на браузер).
const KEYS_URL = 'keys.json';
const CLAIMED_KEY = 'sfrl_claimed_v1';
const USED_KEY = 'sfrl_used_v1';

const $ = (id) => document.getElementById(id);
const state = { keys: [], used: [] };

function loadUsed() {
  try { return JSON.parse(localStorage.getItem(USED_KEY) || '[]'); } catch { return []; }
}
function saveUsed(list) { localStorage.setItem(USED_KEY, JSON.stringify(list)); }

async function boot() {
  try {
    const r = await fetch(KEYS_URL, { cache: 'no-store' });
    const data = await r.json();
    state.keys = Array.isArray(data.keys) ? data.keys : (Array.isArray(data) ? data : []);
  } catch (e) {
    state.keys = [];
  }
  state.used = loadUsed();
  $('status').textContent = 'ключей: ' + state.keys.length;
  render();
}

function render() {
  const box = $('keys');
  box.innerHTML = '';
  $('count').textContent = state.keys.length;
  state.keys.forEach((k) => {
    const used = state.used.includes(k);
    const el = document.createElement('div');
    el.className = 'key ' + (used ? 'used' : 'free');
    el.innerHTML = '<span>' + k + '</span><span class="tag ' + (used ? 'used' : 'free') + '">' + (used ? 'занят' : 'свободен') + '</span>';
    box.appendChild(el);
  });
  const claimed = localStorage.getItem(CLAIMED_KEY);
  if (claimed) showKey(claimed, false);
}

function showKey(k, fresh) {
  const r = $('result');
  r.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'keybig';
  wrap.innerHTML = '<span>' + k + '</span>';
  const btn = document.createElement('button');
  btn.className = 'copy';
  btn.textContent = 'Скопировать';
  btn.onclick = () => {
    navigator.clipboard?.writeText(k);
    btn.textContent = 'Скопировано ✓';
    setTimeout(() => (btn.textContent = 'Скопировать'), 1500);
  };
  wrap.appendChild(btn);
  r.appendChild(wrap);
  if (fresh) {
    const note = document.createElement('div');
    note.style.cssText = 'color:#8f98a3;font-size:12px;margin-top:8px';
    note.textContent = 'Ключ закреплён за этим браузером. Вставь его в окно программы → вкладка «Ключ».';
    r.appendChild(note);
  }
}

function claim() {
  const claimed = localStorage.getItem(CLAIMED_KEY);
  if (claimed) { showKey(claimed, false); return; }
  const used = loadUsed();
  const free = state.keys.filter((k) => !used.includes(k));
  if (!free.length) {
    $('result').innerHTML = '<span style="color:#ff5c5c">Свободных ключей нет — попроси администратора сгенерировать ещё.</span>';
    return;
  }
  const k = free[0];
  used.push(k);
  saveUsed(used);
  localStorage.setItem(CLAIMED_KEY, k);
  render();
  showKey(k, true);
}

$('claim').addEventListener('click', claim);
boot();
