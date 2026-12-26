// Pure functions that map text shown on the page back to its place in a source file

const rx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const named = { '&': 'amp', '<': 'lt', '>': 'gt' };
// Matches the text however it is wrapped or escaped in the source
const loose = (s) =>
  s
    .trim()
    .split(/(\s+|[&<>{}])/)
    .map((part) => {
      if (/^\s+$/.test(part)) return '\\s+';
      if (!/^[&<>{}]$/.test(part)) return rx(part);
      const forms = [`&#${part.charCodeAt(0)};`, rx(part)];
      if (named[part]) forms.unshift(`&${named[part]};`);
      return `(?:${forms.join('|')})`;
    })
    .join('');

function all(regex, text, group = 0) {
  return [...text.matchAll(regex)].map((m) => {
    const start = m.index + m[0].indexOf(m[group]);
    return { start, end: start + m[group].length };
  });
}

/** A string literal that holds exactly this text, e.g. title: "KatchTag". */
function findLiteral(text, value) {
  const hits = [`'`, `"`].flatMap((q) => {
    const body = value.replace(/\\/g, '\\\\').replaceAll(q, `\\${q}`);
    return all(new RegExp(`${q}(${rx(body)})${q}`, 'g'), text, 1).map((h) => ({ ...h, kind: q }));
  });
  return hits.length === 1 ? hits[0] : null;
}

/** Text written directly between tags or expressions in an .astro template. */
function findTemplate(text, value) {
  const head = text.match(/^---\n[\s\S]*?\n---\n/)?.[0].length ?? 0;
  const hits = all(new RegExp(`(?<=[>}]\\s*)(${loose(value)})(?=\\s*[<{])`, 'g'), text.slice(head), 1);
  return hits.length === 1 ? { start: head + hits[0].start, end: head + hits[0].end, kind: 'html' } : null;
}

/** Text in a Markdown body; `nth` picks between identical texts. */
function findMarkdown(text, { value, tag, whole, nth = 0 }) {
  const body = text.match(/^---\n[\s\S]*?\n---\n/)?.[0].length ?? 0;
  // Blank out image syntax so alt text never matches
  const source = ' '.repeat(body) + text.slice(body).replace(/!\[[^\]]*\]\([^)]*\)/g, (m) => ' '.repeat(m.length));
  const t = loose(value);
  let regex = new RegExp(`(${t})`, 'g');
  if (/^h[1-6]$/.test(tag)) regex = new RegExp(`^#+[ ]+(${t})[ ]*$`, 'gm');
  else if (whole) regex = new RegExp(`^(?:[-*][ ]+)?(${t})[ ]*$`, 'gm');
  const hit = all(regex, source, 1)[nth];
  return hit ? { ...hit, kind: 'md' } : null;
}

/** `item.files` lists candidate files, nearest first. `read` returns a file's text. */
export function locate(read, item) {
  if (item.body) {
    const hit = findMarkdown(read(item.files[0]), item);
    return hit && { file: item.files[0], ...hit };
  }
  for (const file of item.files) {
    const text = read(file);
    const hit = findLiteral(text, item.value) ?? (file.endsWith('.astro') ? findTemplate(text, item.value) : null);
    if (hit) return { file, ...hit };
  }
  return null;
}

/** Encode edited text for the place it is written to. */
export function encode(value, kind) {
  const text = value.replace(/\r/g, '').trim();
  if (kind === 'md') return text.replace(/</g, '&lt;').replace(/\s*\n\s*/g, '\n\n');
  const line = text.replace(/\s+/g, ' ');
  if (!line) throw new Error('이 글자는 비워 둘 수 없습니다.');
  if (kind === 'html') return line.replace(/[&<>{}]/g, (c) => `&#${c.charCodeAt(0)};`);
  return line.replace(/\\/g, '\\\\').replaceAll(kind, `\\${kind}`);
}

/** Apply edits to one file's text. All positions refer to the original text. */
export function applyEdits(text, edits) {
  const sorted = [...edits].sort((a, b) => b.start - a.start);
  for (const [i, e] of sorted.entries()) {
    if (sorted[i + 1] && sorted[i + 1].end > e.start) throw new Error('같은 위치를 두 번 수정했습니다.');
    text = text.slice(0, e.start) + e.text + text.slice(e.end);
  }
  // Drop headings and gaps left behind by emptied Markdown blocks
  if (edits.some((e) => e.kind === 'md' && !e.text)) text = text.replace(/^#+[ ]*$/gm, '').replace(/\n{3,}/g, '\n\n');
  return text;
}
