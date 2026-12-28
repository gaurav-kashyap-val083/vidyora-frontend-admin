const MJML_OPEN = '<mjml><mj-body><mj-section><mj-column><mj-text>';
const MJML_CLOSE = '</mj-text></mj-column></mj-section></mj-body></mjml>';

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'strong',
  'em',
  'u',
  's',
  'h2',
  'h3',
  'ul',
  'ol',
  'li',
  'a',
  'blockquote',
]);
const TAG_ALIASES: Record<string, string> = {
  b: 'strong',
  i: 'em',
  strike: 's',
  div: 'p',
  h1: 'h2',
  h4: 'h3',
  h5: 'h3',
  h6: 'h3',
  'mj-text': 'p',
};
const DROPPED_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'template',
  'mj-head',
]);
const BLOCK_TAGS = new Set(['p', 'h2', 'h3', 'ul', 'ol', 'blockquote']);

export function safeLinkUrl(value: string): string | null {
  const trimmed = value.trim();
  try {
    const url = new URL(trimmed);
    return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function parseBody(html: string): HTMLElement {
  return new DOMParser().parseFromString(html, 'text/html').body;
}

function copyChildren(source: Node, target: Node): void {
  source.childNodes.forEach((child) => copyNode(child, target));
}

function copyNode(node: Node, target: Node): void {
  const doc = target.ownerDocument ?? document;
  if (node.nodeType === Node.TEXT_NODE) {
    target.appendChild(doc.createTextNode(node.textContent ?? ''));
    return;
  }
  if (!(node instanceof Element)) return;
  const original = node.tagName.toLowerCase();
  if (DROPPED_TAGS.has(original)) return;
  const tag = TAG_ALIASES[original] ?? original;
  if (!ALLOWED_TAGS.has(tag)) {
    copyChildren(node, target);
    return;
  }
  const element = doc.createElement(tag);
  if (tag === 'a') {
    const href = safeLinkUrl(node.getAttribute('href') ?? '');
    if (!href) {
      copyChildren(node, target);
      return;
    }
    element.setAttribute('href', href);
  }
  copyChildren(node, element);
  const hasBlocks = Array.from(element.children).some((child) =>
    BLOCK_TAGS.has(child.tagName.toLowerCase()),
  );
  if (tag === 'p' && hasBlocks) {
    while (element.firstChild) target.appendChild(element.firstChild);
    return;
  }
  target.appendChild(element);
}

export function sanitizeEmailHtml(html: string): string {
  const source = parseBody(html);
  const output = source.ownerDocument.createElement('div');
  copyChildren(source, output);
  return output.innerHTML;
}

export function mjmlToHtml(body: string): string {
  const html = sanitizeEmailHtml(body).trim();
  if (!html) return '';
  const parsed = parseBody(html);
  const hasBlocks = Array.from(parsed.children).some((child) =>
    BLOCK_TAGS.has(child.tagName.toLowerCase()),
  );
  return hasBlocks ? html : `<p>${html}</p>`;
}

export function htmlToMjml(html: string): string {
  return `${MJML_OPEN}${sanitizeEmailHtml(html)}${MJML_CLOSE}`;
}

export function hasEmailContent(html: string): boolean {
  return (parseBody(html).textContent ?? '').trim().length > 0;
}
