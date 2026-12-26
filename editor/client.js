// In-page editing UI, loaded only by the dev server
const pages = [
  ['/', '홈'],
  ['/projects', '프로젝트 목록'],
  ['/projects/multiplayer-action-game', 'KatchTag'],
  ['/projects/combat-action-game', '전투 액션 게임'],
  ['/about', '소개'],
];

async function call(name, body, query = '') {
  const res = await fetch(`/__editor/${name}${query}`, {
    method: 'POST',
    headers: { 'x-editor': '1' },
    body: body instanceof Blob ? body : JSON.stringify(body ?? {}),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

// ---------- Collect texts and their source positions ----------
// Runs immediately: Astro's dev toolbar strips these attributes later
const nodes = [];
const seen = new Map();
const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (walker.nextNode()) {
  const node = walker.currentNode;
  const el = node.parentElement;
  const value = node.data.trim();
  if (!value || el.closest('script, style, noscript, iframe, .sr-only')) continue;
  const body = Boolean(el.closest('[data-edit-body]'));
  const item = {
    value,
    tag: el.localName,
    file: el.dataset.astroSourceFile,
    loc: el.dataset.astroSourceLoc,
    hint: el.closest('[data-edit-file]')?.dataset.editFile,
    body,
    whole: el.childNodes.length === 1 && /^(p|li)$/.test(el.localName),
  };
  if (body) {
    const key = `${item.whole}|${/^h\d$/.test(item.tag)}|${value}`;
    item.nth = seen.get(key) ?? 0;
    seen.set(key, item.nth + 1);
  }
  nodes.push({ node, item });
}

// ---------- Toolbar ----------
const host = document.createElement('div');
document.body.append(host);
const ui = host.attachShadow({ mode: 'open' });
ui.innerHTML = `
  <style>
    :host { all: initial; }
    .bar { position: fixed; z-index: 2147483000; left: 50%; bottom: 16px; transform: translateX(-50%); display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px; max-width: calc(100vw - 24px); box-sizing: border-box; padding: 10px 12px; background: #fff; color: #14171a; border-radius: 10px; box-shadow: 0 8px 30px rgb(0 0 0 / .5); font: 500 14px/1.4 'Pretendard Variable', system-ui, sans-serif; }
    button, select { font: inherit; height: 36px; padding: 0 12px; border: 1px solid #b9c0c5; border-radius: 6px; background: #fff; color: inherit; cursor: pointer; }
    button:hover:not(:disabled) { background: #eceeef; }
    button:disabled { opacity: .4; cursor: default; }
    button.main { background: #b3261e; border-color: #b3261e; color: #fff; }
    button.main:hover:not(:disabled) { background: #8f1d17; }
    :focus-visible { outline: 2px solid #1d6fd8; outline-offset: 2px; }
    #msg { min-width: 200px; max-width: 420px; white-space: pre-wrap; overflow-wrap: anywhere; }
    #msg.error { color: #b3261e; }
  </style>
  <div class="bar" role="toolbar" aria-label="편집 도구">
    <select id="page" aria-label="페이지 이동"></select>
    <button id="mode"></button>
    <span id="msg" role="status"></span>
    <button id="undo">되돌리기</button>
    <button id="save">저장</button>
    <button id="publish" class="main">사이트에 공개</button>
    <button id="cancel" hidden>취소</button>
  </div>
  <input id="file" type="file" accept="image/*" hidden />`;
const $ = (id) => ui.getElementById(id);

const css = document.createElement('style');
css.textContent = `
  astro-dev-toolbar { display: none !important; }
  body { padding-bottom: 90px; }
  .ed-on [data-ed] { cursor: text; border-radius: 2px; }
  .ed-on [data-ed]:hover { outline: 2px dashed #58a6ff; outline-offset: 3px; }
  .ed-on [data-ed]:focus { outline: 2px solid #58a6ff; outline-offset: 3px; }
  .ed-on [data-ed].ed-dirty { background: rgb(88 166 255 / .22); }
  .ed-on img[data-ed-img] { cursor: pointer; }
  .ed-on img[data-ed-img]:hover, .ed-on img.ed-drop { outline: 4px solid #58a6ff; outline-offset: -4px; }`;
document.head.append(css);

let editing = sessionStorage.getItem('ed-mode') !== 'view';
let state = { undo: 0, changed: 0 };
let busy = false;
let confirming = false;
const spans = [];
const dirty = () => spans.filter((s) => s.el.textContent.trim() !== s.item.value);

function say(text, error = false) {
  $('msg').textContent = text;
  $('msg').className = error ? 'error' : '';
}

function refresh() {
  const count = dirty().length;
  document.documentElement.classList.toggle('ed-on', editing);
  for (const s of spans) {
    if (editing) s.el.contentEditable = 'plaintext-only';
    else s.el.removeAttribute('contenteditable');
    s.el.classList.toggle('ed-dirty', s.el.textContent.trim() !== s.item.value);
  }
  $('mode').textContent = editing ? '편집 끄기' : '편집 켜기';
  $('save').textContent = count ? `저장 (${count})` : '저장';
  $('save').disabled = busy || !count;
  $('undo').disabled = busy || (!state.undo && !count);
  $('publish').disabled = busy || count > 0;
  $('publish').textContent = confirming ? '네, 공개합니다' : '사이트에 공개';
  $('cancel').hidden = !confirming;
}

const idle = () => (state.changed ? `아직 공개하지 않은 파일 ${state.changed}개` : '글자나 이미지를 눌러 수정하세요');

function reload(message) {
  sessionStorage.setItem('ed-msg', message);
  leaving = true;
  // Give the dev server a moment to pick up the changed file
  setTimeout(() => location.reload(), 700);
}

async function task(message, fn) {
  if (busy) return;
  busy = true;
  confirming = false;
  say(message);
  refresh();
  try {
    await fn();
  } catch (error) {
    say(error.message, true);
  }
  busy = false;
  refresh();
}

const save = () =>
  dirty().length &&
  task('저장하는 중', async () => {
    await call('save', { items: dirty().map((s) => ({ ...s.item, next: s.el.innerText })) });
    reload('저장했습니다');
  });

// ---------- Text ----------
let leaving = false;
call('resolve', { items: nodes.map((n) => n.item) })
  .then((result) => {
    state = result;
    nodes.forEach(({ node, item }, i) => {
      if (!result.editable[i] || !node.isConnected) return;
      const lead = node.data.length - node.data.trimStart().length;
      const target = lead ? node.splitText(lead) : node;
      if (target.data.length > item.value.length) target.splitText(item.value.length);
      const el = document.createElement('span');
      el.dataset.ed = '';
      target.replaceWith(el);
      el.append(target);
      spans.push({ el, item });
      el.addEventListener('input', () => {
        confirming = false;
        refresh();
        say('저장하면 원본 파일에 반영됩니다');
      });
      el.addEventListener('keydown', (e) => {
        // Enter makes a new paragraph only inside project articles
        if (e.key === 'Enter' && !e.isComposing && !(item.body && item.whole && item.tag === 'p')) e.preventDefault();
        if (e.key === 'Escape') {
          el.textContent = item.value;
          el.blur();
          refresh();
        }
      });
    });
    say(sessionStorage.getItem('ed-msg') ?? idle());
    sessionStorage.removeItem('ed-msg');
    refresh();
  })
  .catch((error) => say(error.message, true));

// ---------- Images ----------
let imageFile = null;

function assetOf(img) {
  const href = new URL(img.currentSrc || img.src, location.href).searchParams.get('href');
  return href?.match(/\/(src\/assets\/[^?]+)/)?.[1];
}

const replaceImage = (file, blob) =>
  task('이미지를 바꾸는 중', async () => {
    if (dirty().length) throw new Error('수정한 글자를 먼저 저장해 주세요.');
    if (!blob.type.startsWith('image/')) throw new Error('이미지 파일만 넣을 수 있습니다.');
    await call('image', blob, `?file=${encodeURIComponent(file)}`);
    reload('이미지를 바꿨습니다');
  });

document.querySelectorAll('img').forEach((img) => {
  if (!assetOf(img)) return;
  img.dataset.edImg = '';
  img.title = '눌러서 이미지 바꾸기';
  // The dev server caches images for a year, so skip the cache with a version tag
  const bust = (u) => u.replace(/(\/_image\?[^\s]+)/g, `$1&v=${Date.now()}`);
  if (img.srcset) img.srcset = bust(img.srcset);
  img.src = bust(img.getAttribute('src'));
  img.addEventListener('dragover', (e) => {
    if (!editing) return;
    e.preventDefault();
    img.classList.add('ed-drop');
  });
  img.addEventListener('dragleave', () => img.classList.remove('ed-drop'));
  img.addEventListener('drop', (e) => {
    if (!editing) return;
    e.preventDefault();
    img.classList.remove('ed-drop');
    if (e.dataTransfer.files[0]) replaceImage(assetOf(img), e.dataTransfer.files[0]);
  });
});

$('file').addEventListener('change', () => {
  const [blob] = $('file').files;
  if (blob && imageFile) replaceImage(imageFile, blob);
  $('file').value = '';
});

// While editing, clicks select text or images instead of following links
document.addEventListener(
  'click',
  (e) => {
    if (!editing || e.composedPath().includes(host)) return;
    const img = e.target.closest?.('img[data-ed-img]');
    if (e.target.closest?.('a')) e.preventDefault();
    if (img && !busy) {
      imageFile = assetOf(img);
      $('file').click();
    }
  },
  true,
);

// ---------- Buttons ----------
const here = location.pathname.replace(/(.)\/$/, '$1');
for (const [href, label] of pages) $('page').append(new Option(label, href, false, href === here));
$('page').addEventListener('change', () => (location.href = $('page').value));
$('mode').addEventListener('click', () => {
  editing = !editing;
  sessionStorage.setItem('ed-mode', editing ? 'edit' : 'view');
  refresh();
});
$('save').addEventListener('click', save);
$('cancel').addEventListener('click', () => {
  confirming = false;
  say(idle());
  refresh();
});
$('undo').addEventListener('click', () => {
  if (dirty().length) {
    for (const s of dirty()) s.el.textContent = s.item.value;
    say('저장 전 수정을 취소했습니다');
    refresh();
    return;
  }
  task('되돌리는 중', async () => {
    await call('undo');
    reload('마지막 저장을 되돌렸습니다');
  });
});
$('publish').addEventListener('click', () => {
  if (!confirming) {
    confirming = true;
    say('지금 내용을 누구나 볼 수 있게 공개할까요?');
    refresh();
    return;
  }
  task('확인하고 올리는 중입니다. 20초쯤 걸립니다', async () => {
    await call('publish');
    state.changed = 0;
    say('올렸습니다. 1~2분 뒤 사이트에 반영됩니다');
  });
});
addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    e.preventDefault();
    save();
  }
});
addEventListener('beforeunload', (e) => {
  if (!leaving && dirty().length) e.preventDefault();
});
refresh();
