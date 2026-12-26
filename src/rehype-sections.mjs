// Group each h2 and what follows into a section: text on one side, images on the other.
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

export default function rehypeSections() {
  return (tree) => {
    const groups = [];
    for (const node of tree.children) {
      if (node.type !== 'element') continue;
      if (node.tagName === 'h2' || !groups.length) groups.push([]);
      groups.at(-1).push(node);
    }
    tree.children = groups.map((nodes) => {
      const media = nodes.filter(isMedia);
      const heading = nodes.filter((n) => n.tagName === 'h2');
      const text = nodes.filter((n) => !isMedia(n) && n.tagName !== 'h2');
      for (const p of media) p.children = p.children.map((c) => (c.tagName === 'img' ? withClip(c) : c));
      return media.length
        ? box('section', ['with-media'], [box('div', ['text'], [...heading, ...text]), box('div', ['media'], media)])
        : box('section', ['text-only'], [...heading, box('div', ['text'], text)]);
    });
  };
}
