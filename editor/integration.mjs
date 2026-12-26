// Dev-only visual editor. Nothing here runs in `astro build`.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { applyEdits, encode, locate } from './source.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const run = promisify(execFile);
const history = [];
let publishing = false;

/** Resolve a path and make sure it stays inside src/. */
function inSrc(file, pattern) {
  const full = path.resolve(root, file);
  const rel = path.relative(path.join(root, 'src'), full);
  if (rel.startsWith('..') || path.isAbsolute(rel) || !pattern.test(full) || !fs.existsSync(full)) {
    throw new Error('수정할 수 없는 파일입니다.');
  }
  return full;
}

const readText = (file) => fs.readFileSync(inSrc(file, /\.(astro|ts|md)$/), 'utf8').replace(/\r\n/g, '\n');

/** Write files, then wait until Astro has re-read any changed article. */
async function put(files) {
  const store = path.join(root, '.astro/data-store.json');
  const stamp = () => fs.statSync(store, { throwIfNoEntry: false })?.mtimeMs ?? 0;
  const before = stamp();
  for (const [file, data] of files) fs.writeFileSync(file, data);
  if (!files.some(([file]) => file.endsWith('.md'))) return;
  for (let i = 0; i < 50 && stamp() === before; i++) await new Promise((done) => setTimeout(done, 100));
}

async function write(files) {
  history.push(files.map(([file]) => [file, fs.readFileSync(file)]));
  await put(files);
}

async function readBody(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error('파일이 너무 큽니다.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

const json = async (req) => JSON.parse((await readBody(req, 2e6)).toString('utf8'));
const git = async (...args) => (await run('git', args, { cwd: root, timeout: 60000 })).stdout.trim();
const changed = async () => (await git('status', '--porcelain', '--', 'src', 'public')).split('\n').filter(Boolean).length;

const routes = {
  async resolve(req) {
    const { items } = await json(req);
    return {
      editable: items.map((item) => {
        try {
          return Boolean(locate(readText, item));
        } catch {
          return false;
        }
      }),
      undo: history.length,
      changed: await changed(),
    };
  },

  async save(req) {
    const { items } = await json(req);
    const byFile = new Map();
    for (const item of items) {
      const hit = locate(readText, item);
      if (!hit) throw new Error(`원본에서 찾지 못했습니다: ${item.value.slice(0, 30)}`);
      const file = inSrc(hit.file, /\.(astro|ts|md)$/);
      const edits = byFile.get(file) ?? [];
      // The same source text can be shown in several places on one page
      if (!edits.some((e) => e.start === hit.start && e.end === hit.end)) edits.push({ ...hit, text: encode(item.next, hit.kind) });
      byFile.set(file, edits);
    }
    await write([...byFile].map(([file, edits]) => [file, applyEdits(readText(file), edits)]));
    return {};
  },

  async image(req, url) {
    const file = inSrc(url.searchParams.get('file') ?? '', /[\\/]src[\\/]assets[\\/].+\.(jpe?g|png|webp)$/i);
    const input = await readBody(req, 60e6);
    const image = sharp(input).rotate().resize({ width: 2560, withoutEnlargement: true });
    const ext = path.extname(file).toLowerCase();
    const output = ext === '.png' ? image.png() : ext === '.webp' ? image.webp({ quality: 92 }) : image.flatten({ background: '#0c0d0e' }).jpeg({ quality: 92 });
    await write([[file, await output.toBuffer()]]);
    return {};
  },

  async undo() {
    const last = history.pop();
    if (!last) throw new Error('되돌릴 내용이 없습니다.');
    await put(last);
    return {};
  },

  async publish() {
    if (publishing) throw new Error('이미 공개하는 중입니다.');
    publishing = true;
    try {
      // Build first so a broken page never reaches the live site
      await run(process.execPath, [path.join(root, 'node_modules/astro/astro.js'), 'build'], { cwd: root, timeout: 180000, maxBuffer: 2e7 });
      if (await changed()) {
        await git('add', '-A', '--', 'src', 'public');
        await git('commit', '-m', 'Update content from the visual editor', '--', 'src', 'public');
      }
      await git('push', 'origin', 'HEAD:main');
      return {};
    } finally {
      publishing = false;
    }
  },
};

export default function editor() {
  return {
    name: 'visual-editor',
    hooks: {
      'astro:config:setup': ({ command, injectScript }) => {
        if (command === 'dev') injectScript('page', `import '/editor/client.js';`);
      },
      'astro:server:setup': ({ server }) => {
        server.middlewares.use('/__editor/', async (req, res) => {
          const url = new URL(req.url, 'http://localhost');
          const send = (status, body) => {
            res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify(body));
          };
          // Only this page, on this computer, may change files
          const host = req.headers.host ?? '';
          const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) && req.headers.origin === `http://${host}`;
          const route = Object.hasOwn(routes, url.pathname.slice(1)) && routes[url.pathname.slice(1)];
          if (req.method !== 'POST' || !local || req.headers['x-editor'] !== '1' || !route) return send(403, { error: '허용되지 않은 요청입니다.' });
          try {
            send(200, await route(req, url));
          } catch (error) {
            send(400, { error: String(error.stderr || error.message).trim().slice(-600) });
          }
        });
      },
    },
  };
}
