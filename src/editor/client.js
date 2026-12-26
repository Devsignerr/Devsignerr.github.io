// In-page editing UI for the site owner
import { GitHub, TOKEN_KEY } from './github.js';

const github = new GitHub(localStorage.getItem(TOKEN_KEY));
const pages = [
  ['/', '홈'],
  ['/projects/archeage-chronicles', '아키에이지 크로니클'],
  ['/projects/chrono-odyssey', '크로노 오디세이'],
  ['/projects/multiplayer-action-game', 'KatchTag'],
  ['/projects/combat-action-game', '전투 액션 게임'],
  ['/projects/deaths-door', "Death's Door 모작"],
  ['/projects/dungreed', '던그리드 모작'],
  ['/projects/wizard-of-legend', 'Wizard of Legend 모작'],
];

// ---------- Toolbar ----------
const host = document.createElement('div');
document.body.append(host);
const ui = host.attachShadow({ mode: 'open' });
ui.innerHTML = `
  <style>
    :host { all: initial; }
    [hidden] { display: none !important; }
    .bar { position: fixed; z-index: 2147483000; left: 50%; bottom: 12px; transform: translateX(-50%); display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px; width: max-content; max-width: calc(100vw - 16px); box-sizing: border-box; padding: 10px 12px; background: #fff; color: #14171a; border-radius: 10px; box-shadow: 0 8px 30px rgb(0 0 0 / .5); font: 500 15px/1.4 'Pretendard Variable', system-ui, sans-serif; word-break: keep-all; }
    button, select { font: inherit; height: 40px; padding: 0 12px; border: 1px solid #b9c0c5; border-radius: 6px; background: #fff; color: inherit; cursor: pointer; }
    button:hover:not(:disabled) { background: #eceeef; }
    button:disabled { opacity: .4; cursor: default; }
    button.main { background: #b3261e; border-color: #b3261e; color: #fff; }
    button.main:hover:not(:disabled) { background: #8f1d17; }
    :focus-visible { outline: 2px solid #1d6fd8; outline-offset: 2px; }
    #msg { flex: 1 1 100%; text-align: center; overflow-wrap: anywhere; }
    #msg.error { color: #b3261e; }
  </style>
  <div class="bar" role="toolbar" aria-label="편집 도구">
    <span id="msg" role="status">불러오는 중</span>
    <select id="page" aria-label="페이지 이동"></select>
    <button id="undo">되돌리기</button>
    <button id="publish" class="main">사이트에 올리기</button>
    <button id="cancel" hidden>취소</button>
    <button id="exit">수정 끝내기</button>
    <button id="logout">로그아웃</button>
  </div>
  <input id="file" type="file" accept="image/*" hidden />`;
const $ = (id) => ui.getElementById(id);

const css = document.createElement('style');
css.textContent = `
  body { padding-bottom: 130px; }
  [data-ed] { cursor: text; border-radius: 2px; }
  [data-ed]:hover { outline: 2px dashed #58a6ff; outline-offset: 3px; }
  [data-ed]:focus { outline: 2px solid #58a6ff; outline-offset: 3px; }
  [data-ed].ed-dirty { background: rgb(88 166 255 / .25); }
  .play { display: none; }
  img[data-ed-img] { cursor: pointer; }
  img[data-ed-img]:hover, img.ed-drop { outline: 4px solid #58a6ff; outline-offset: -4px; }`;
document.head.append(css);

const HELP = '글자나 사진을 눌러서 고치세요';
const spans = [];
const images = new Map();
let busy = true;
let confirming = null;
const textOf = (el) => el.innerText.replace(/\u00a0/g, ' ').trim();
const dirty = () => spans.filter((s) => s.changed);
const count = () => dirty().length + images.size;

function say(text, error = false) {
  $('msg').textContent = text;
  $('msg').className = error ? 'error' : '';
}

function refresh() {
  for (const s of spans) s.el.classList.toggle('ed-dirty', s.changed);
  $('undo').disabled = busy || Boolean(confirming) || (!count() && !github.canUndo());
  $('publish').disabled = busy || (!confirming && !count());
  $('publish').textContent = confirming ? '네' : count() ? `사이트에 올리기 (${count()})` : '사이트에 올리기';
  $('cancel').hidden = !confirming;
}

function ask(question, action) {
  confirming = action;
  say(question);
  refresh();
}

async function task(message, fn) {
  busy = true;
  confirming = null;
  say(message);
  refresh();
  try {
    await fn();
  } catch (error) {
    say(error instanceof TypeError ? '인터넷 연결을 확인하고 다시 눌러 주세요.' : error.message, true);
  }
  busy = false;
  refresh();
}

/** Wait for the public site to finish updating, then show the new page. */
async function waitForSite(sha) {
  say('올렸습니다. 사이트에 반영되는 중입니다 (1분쯤 걸립니다)');
  for (let i = 0; i < 40; i++) {
    await new Promise((done) => setTimeout(done, 6000));
    const result = await github.deployment(sha).catch(() => null);
    if (result === 'failure') throw new Error('반영하지 못했습니다. 사이트는 이전 모습 그대로입니다. 되돌리기를 눌러 주세요.');
    if (result === 'success') {
      sessionStorage.setItem('ed-msg', '사이트에 반영됐습니다');
      // Refresh the browser's cached copy before reloading
      await fetch(location.href, { cache: 'reload' });
      location.reload();
      return;
    }
  }
  say('올렸습니다. 반영이 늦어지고 있으니 잠시 뒤 새로고침해 주세요.');
}

// ---------- Text ----------
function collect() {
  const found = [];
  const seen = new Map();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const el = node.parentElement;
    const value = node.data.trim();
    if (!value || value === ',' || el.closest('script, style, iframe, .sr-only')) continue;
    const files = [];
    for (let up = el.closest('[data-edit-file]'); up; up = up.parentElement?.closest('[data-edit-file]')) files.push(up.dataset.editFile);
    if (!files.length) continue;
    const item = { value, files, tag: el.localName, body: Boolean(el.closest('[data-edit-body]')) };
    item.whole = el.childNodes.length === 1 && /^(p|li)$/.test(item.tag);
    if (item.body) {
      const key = `${item.whole}|${/^h\d$/.test(item.tag)}|${value}`;
      item.nth = seen.get(key) ?? 0;
      seen.set(key, item.nth + 1);
    }
    found.push({ node, item });
  }
  return found;
}

function makeEditable({ node, item }) {
  const lead = node.data.length - node.data.trimStart().length;
  const target = lead ? node.splitText(lead) : node;
  if (target.data.length > item.value.length) target.splitText(item.value.length);
  const el = document.createElement('span');
  el.dataset.ed = '';
  target.replaceWith(el);
  el.append(target);
  el.contentEditable = 'plaintext-only';
  const span = { el, item, changed: false, multiline: item.body && item.whole && item.tag === 'p' };
  spans.push(span);
  el.addEventListener('input', () => {
    confirming = null;
    span.changed = textOf(el) !== item.value.replace(/\s+/g, ' ');
    say(count() ? '다 고쳤으면 빨간 버튼을 누르세요' : HELP);
    refresh();
  });
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing && !span.multiline) e.preventDefault();
    if (e.key === 'Escape') {
      reset(span);
      el.blur();
    }
  });
}

function reset(span) {
  span.el.textContent = span.item.value;
  span.changed = false;
  refresh();
}

// ---------- Images ----------
let picked = null;

/** Shrink to 2560px and convert to the format of the file being replaced. */
async function convert(file, path) {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('열 수 없는 사진입니다. JPG나 PNG 파일을 넣어 주세요.');
  });
  const scale = Math.min(1, 2560 / bitmap.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  const png = path.endsWith('.png');
  if (!png) {
    ctx.fillStyle = '#121212';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL(png ? 'image/png' : 'image/jpeg', 0.92);
}

const setImage = (path, file) =>
  task('사진을 넣는 중', async () => {
    const data = await convert(file, path);
    images.set(path, data.split(',')[1]);
    for (const img of document.querySelectorAll('img[data-ed-img]')) {
      if (img.dataset.edImg !== path) continue;
      img.dataset.edOld ??= JSON.stringify([img.getAttribute('src'), img.getAttribute('srcset')]);
      img.removeAttribute('srcset');
      img.src = data;
    }
    say('다 고쳤으면 빨간 버튼을 누르세요');
  });

function resetImages() {
  images.clear();
  for (const img of document.querySelectorAll('img[data-ed-old]')) {
    const [src, srcset] = JSON.parse(img.dataset.edOld);
    if (srcset) img.setAttribute('srcset', srcset);
    img.src = src;
    delete img.dataset.edOld;
  }
}

function setupImages() {
  for (const img of document.images) {
    const path = github.asset(new URL(img.src, location.href).pathname);
    if (!path) continue;
    img.dataset.edImg = path;
    img.title = '눌러서 사진 바꾸기';
    img.addEventListener('dragover', (e) => {
      e.preventDefault();
      img.classList.add('ed-drop');
    });
    img.addEventListener('dragleave', () => img.classList.remove('ed-drop'));
    img.addEventListener('drop', (e) => {
      e.preventDefault();
      img.classList.remove('ed-drop');
      if (!busy && e.dataTransfer.files[0]) setImage(path, e.dataTransfer.files[0]);
    });
  }
}

$('file').addEventListener('change', () => {
  const [file] = $('file').files;
  if (file && picked) setImage(picked, file);
  $('file').value = '';
});

// Clicks edit text and images instead of following links
document.addEventListener(
  'click',
  (e) => {
    if (e.composedPath().includes(host)) return;
    if (e.target.closest?.('a')) e.preventDefault();
    const img = e.target.closest?.('img[data-ed-img]');
    if (img && !busy) {
      picked = img.dataset.edImg;
      $('file').click();
    }
  },
  true,
);

// ---------- Buttons ----------
const here = location.pathname.replace(/(.)\/$/, '$1');
for (const [href, label] of pages) $('page').append(new Option(label, href, false, href === here));
$('page').addEventListener('change', () => (location.href = $('page').value));

$('publish').addEventListener('click', () => {
  if (confirming) return confirming();
  ask('고친 내용을 실제 사이트에 올릴까요?', () =>
    task('올리는 중', async () => {
      const sha = await github.publish(
        dirty().map((s) => ({ ...s.item, next: textOf(s.el) })),
        images,
      );
      for (const s of dirty()) {
        s.item.value = textOf(s.el);
        s.changed = false;
      }
      images.clear();
      await waitForSite(sha);
    }),
  );
});

$('undo').addEventListener('click', () => {
  if (count()) {
    dirty().forEach(reset);
    resetImages();
    say('고치던 내용을 취소했습니다');
    refresh();
    return;
  }
  ask('마지막으로 올린 수정을 되돌릴까요?', () => task('되돌리는 중', async () => waitForSite(await github.undo())));
});

$('cancel').addEventListener('click', () => {
  confirming = null;
  say(HELP);
  refresh();
});

$('exit').addEventListener('click', () => {
  if (count()) return say('아직 올리지 않은 수정이 있습니다. 올리거나 되돌린 뒤 끝내 주세요.', true);
  sessionStorage.removeItem('site-editor-on');
  location.reload();
});

$('logout').addEventListener('click', () => {
  localStorage.removeItem(TOKEN_KEY);
  location.reload();
});

addEventListener('beforeunload', (e) => {
  if (count()) e.preventDefault();
});

// ---------- Start ----------
task('불러오는 중', async () => {
  await github.open();
  const found = collect();
  await github.load(found.flatMap((f) => f.item.files));
  found.filter((f) => github.find(f.item)).forEach(makeEditable);
  setupImages();
  say(sessionStorage.getItem('ed-msg') ?? HELP);
  sessionStorage.removeItem('ed-msg');
});
