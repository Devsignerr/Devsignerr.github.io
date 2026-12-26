// Lay out a game page: h2 opens a chapter and h3 a topic.
// An image gets a play button when public/clips/<same name>.mp4 exists.
import { existsSync } from 'node:fs';

const isMedia = (n) => n.tagName === 'p' && n.children.some((c) => c.tagName === 'img');
const box = (tagName, className, children) => ({ type: 'element', tagName, properties: { className }, children });

function withClip(img) {
  const name = img.properties?.src?.match(/([^/]+)\.\w+$/)?.[1];
  if (!name || !existsSync(`public/clips/${name}.mp4`)) return img;
  const button = box('button', ['play'], []);
  Object.assign(button.properties, { type: 'button', ariaLabel: `재생 또는 정지: ${img.properties.alt}` });
  const clip = box('span', ['clip'], [img, button]);
  clip.properties.dataClip = `/clips/${name}.mp4`;
  return clip;
}

/** Split nodes into groups that each start at the given heading level. */
function split(nodes, level) {
  const groups = [];
  for (const node of nodes) {
    if (node.tagName === level || !groups.length) groups.push([]);
    groups.at(-1).push(node);
  }
  return groups;
}

/** Images in one box, with a play button on those that have a clip. */
function mediaBox(nodes) {
  for (const p of nodes) p.children = p.children.map((c) => (c.tagName === 'img' ? withClip(c) : c));
  return box('div', ['media'], nodes);
}

/** A chapter (h2): its title and lead on the left, one column of topics (h3) on the right. */
function chapter(nodes) {
  const [lead, ...topics] = split(nodes, 'h3');
  const leadMedia = lead.filter(isMedia);
  const body = topics.map((topic) => {
    const media = topic.filter(isMedia);
    const text = topic.filter((n) => !isMedia(n));
    return box('div', ['item'], media.length ? [...text, mediaBox(media)] : text);
  });
  if (leadMedia.length) body.unshift(mediaBox(leadMedia));
  return box('section', ['chapter'], [
    box('div', ['head', 'text'], lead.filter((n) => !leadMedia.includes(n))),
    box('div', ['body'], body),
  ]);
}

export default function rehypeSections() {
  return (tree) => {
    const nodes = tree.children.filter((n) => n.type === 'element');
    tree.children = split(nodes, 'h2').map(chapter);
  };
}
