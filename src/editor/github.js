// Reads and writes the site's source through the GitHub API, using the owner's token
import { applyEdits, encode, locate } from './source.mjs';

const API = import.meta.env?.PUBLIC_EDITOR_API ?? 'https://api.github.com';
const REPO = '/repos/Devsignerr/Devsignerr.github.io';
const MESSAGE = 'Update content from the site editor';
export const TOKEN_KEY = 'site-editor-token';

export class GitHub {
  constructor(token) {
    this.token = token;
    this.texts = new Map();
  }

  async api(path, { method = 'GET', body, raw = false } = {}) {
    const res = await fetch(API + REPO + path, {
      method,
      cache: 'no-store',
      headers: {
        authorization: `Bearer ${this.token}`,
        accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
      },
      body: body && JSON.stringify(body),
    });
    if (res.ok) return raw ? res.text() : res.json();
    if (res.status === 401) throw new Error('열쇠가 맞지 않거나 만료됐습니다. 로그아웃한 뒤 새 열쇠를 넣어 주세요.');
    if (res.status === 403 || res.status === 404) throw new Error('이 열쇠에는 사이트를 수정할 권한이 없습니다.');
    if (res.status === 409 || res.status === 422) throw new Error('그사이 다른 곳에서 수정됐습니다. 다시 눌러 주세요.');
    throw new Error(`GitHub 오류 (${res.status})`);
  }

  /** Load the newest list of source files. */
  async open() {
    const ref = await this.api('/git/ref/heads/main');
    if (ref.object.sha === this.head) return;
    const commit = await this.api(`/git/commits/${ref.object.sha}`);
    const { tree } = await this.api(`/git/trees/${commit.tree.sha}?recursive=1`);
    this.head = ref.object.sha;
    this.commit = commit;
    this.files = new Map(tree.filter((f) => f.type === 'blob' && f.path.startsWith('src/')).map((f) => [f.path, f.sha]));
    this.texts.clear();
  }

  async load(paths) {
    await Promise.all(
      [...new Set(paths)].map(async (path) => {
        if (this.texts.has(path) || !this.files.has(path)) return;
        const text = await this.api(`/git/blobs/${this.files.get(path)}`, { raw: true });
        this.texts.set(path, text.replace(/\r\n/g, '\n'));
      }),
    );
  }

  find(item) {
    return locate((path) => this.texts.get(path) ?? '', item);
  }

  /** Source path of an optimized image such as /_astro/duel.Ab12_x.webp */
  asset(src) {
    const name = src.match(/\/_astro\/([^/]+?)\.[^/]*$/)?.[1];
    const hits = [...this.files.keys()].filter((p) => p.startsWith('src/assets/') && p.split('/').pop().replace(/\.[^.]+$/, '') === name);
    return hits.length === 1 ? hits[0] : null;
  }

  /** Create one commit with all text and image changes. */
  async commitChanges(items, images) {
    await this.open();
    await this.load(items.flatMap((i) => i.files));
    const byFile = new Map();
    for (const item of items) {
      const hit = this.find(item);
      if (!hit) throw new Error(`원본에서 찾지 못했습니다: ${item.value.slice(0, 30)}`);
      const edits = byFile.get(hit.file) ?? [];
      const text = encode(item.next, hit.kind);
      const same = edits.find((e) => e.start === hit.start && e.end === hit.end);
      if (same && same.text !== text) throw new Error('같은 글자를 서로 다르게 고쳤습니다.');
      if (!same) edits.push({ ...hit, text });
      byFile.set(hit.file, edits);
    }
    const tree = [...byFile].map(([path, edits]) => ({ path, mode: '100644', type: 'blob', content: applyEdits(this.texts.get(path), edits) }));
    for (const [path, base64] of images) {
      const blob = await this.api('/git/blobs', { method: 'POST', body: { content: base64, encoding: 'base64' } });
      tree.push({ path, mode: '100644', type: 'blob', sha: blob.sha });
    }
    const next = await this.api('/git/trees', { method: 'POST', body: { base_tree: this.commit.tree.sha, tree } });
    return this.api('/git/commits', { method: 'POST', body: { message: MESSAGE, tree: next.sha, parents: [this.head] } });
  }

  async push(commit) {
    await this.api('/git/refs/heads/main', { method: 'PATCH', body: { sha: commit.sha, force: false } });
    return commit.sha;
  }

  async publish(items, images) {
    return this.push(await this.commitChanges(items, images));
  }

  canUndo() {
    return this.commit?.message === MESSAGE;
  }

  /** Bring back the content from before the last edit, as a new commit. */
  async undo() {
    await this.open();
    if (!this.canUndo()) throw new Error('되돌릴 수정이 없습니다.');
    const parent = await this.api(`/git/commits/${this.commit.parents[0].sha}`);
    return this.push(
      await this.api('/git/commits', { method: 'POST', body: { message: 'Undo last site editor update', tree: parent.tree.sha, parents: [this.head] } }),
    );
  }

  /** 'success', 'failure' or null while the site is still updating. */
  async deployment(sha) {
    const { workflow_runs: runs } = await this.api(`/actions/runs?head_sha=${sha}`);
    const run = runs[0];
    return run?.status === 'completed' ? (run.conclusion === 'success' ? 'success' : 'failure') : null;
  }
}
