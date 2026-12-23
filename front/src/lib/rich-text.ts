import { HTML_NAMED_ENTITIES } from "@/lib/html-named-entities";

const ALLOWED_TAGS = new Set([
  "a",
  "b",
  "blockquote",
  "br",
  "code",
  "em",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "i",
  "li",
  "ol",
  "p",
  "pre",
  "s",
  "strike",
  "strong",
  "u",
  "ul",
]);

const VOID_TAGS = new Set(["br", "hr"]);
const MAX_NESTING_DEPTH = 40;
const UNSAFE_HREF_CHARS =
  /[\u0000-\u0020\u007F-\u009F\u00A0\u1680\u180E\u2000-\u200F\u2028-\u202F\u205F\u2060\u3000\uFEFF\\<>"']/;

const DROP_WITH_CONTENT = new Set([
  "base",
  "button",
  "embed",
  "form",
  "head",
  "iframe",
  "input",
  "link",
  "math",
  "meta",
  "noscript",
  "object",
  "option",
  "script",
  "select",
  "style",
  "svg",
  "template",
  "textarea",
  "title",
]);

type HtmlNode =
  | { type: "text"; value: string }
  | {
      type: "element";
      name: string;
      attrs: Record<string, string>;
      children: HtmlNode[];
    };

export function plainTextFromHtml(value: string | null | undefined): string {
  if (!value) {
    return "";
  }

  return decodeEntities(
    value
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|h[1-6]|li|blockquote|div|tr)>/gi, "\n")
      .replace(/<hr\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, ""),
  )
    .replace(/\u00a0/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function hasRichTextContent(value: string | null | undefined): boolean {
  return plainTextFromHtml(value).length > 0;
}

/** Allowlisted HTML from the admin editor, safe to inject into the page. */
export function sanitizeRichTextHtml(value: string | null | undefined): string {
  if (!value?.trim()) {
    return "";
  }

  const source = value.trim();
  if (!source.includes("<")) {
    return serializePlainText(decodeEntities(source));
  }

  try {
    return serializeNodes(sanitizeNodes(parseFragment(source), 0));
  } catch {
    return serializePlainText(plainTextFromHtml(source));
  }
}

function serializePlainText(value: string): string {
  return escapeText(value.replace(/\r\n?/g, "\n")).replace(/\n/g, "<br>");
}

/** Each `<hr>` from the editor starts a new project section. */
export function richTextSections(value: string | null | undefined): string[] {
  const html = sanitizeRichTextHtml(value);
  if (!html) {
    return [];
  }

  return splitRootSections(html)
    .map((section) => trimSectionBreaks(section))
    .filter((section) => hasRichTextContent(section));
}

function parseFragment(source: string): HtmlNode[] {
  return parseNodes(new Reader(source), null, 0);
}

function parseNodes(
  reader: Reader,
  closing: string | null,
  depth: number,
): HtmlNode[] {
  if (depth > MAX_NESTING_DEPTH) {
    throw new Error("Rich text nesting is too deep");
  }

  const nodes: HtmlNode[] = [];

  while (!reader.done) {
    skipIgnorable(reader);
    if (reader.done) {
      break;
    }

    if (reader.startsWith("</")) {
      const closeName = peekCloseName(reader);
      if (closing && closeName === closing) {
        consumeCloseTag(reader);
        return nodes;
      }
      consumeCloseTag(reader);
      continue;
    }

    if (reader.peek() === "<" && isTagStart(reader)) {
      const element = parseElement(reader, depth);
      if (element) {
        nodes.push(element);
      }
      continue;
    }

    const text = readText(reader);
    if (text) {
      nodes.push({ type: "text", value: text });
    } else if (reader.peek() === "<") {
      nodes.push({ type: "text", value: "<" });
      reader.advance();
    }
  }

  return nodes;
}

function parseElement(reader: Reader, depth: number): HtmlNode | null {
  if (!reader.consume("<")) {
    return null;
  }

  const name = readName(reader).toLowerCase();
  const attrs: Record<string, string> = {};

  while (!reader.done) {
    skipWhitespace(reader);
    if (reader.startsWith("/>") || reader.peek() === ">") {
      break;
    }
    if (!/[A-Za-z_:]/.test(reader.peek())) {
      reader.advance();
      continue;
    }
    const attributeName = readName(reader).toLowerCase();
    skipWhitespace(reader);
    let rawValue = "";
    if (reader.consume("=")) {
      skipWhitespace(reader);
      rawValue = readAttributeValue(reader);
    }
    attrs[attributeName] = rawValue;
  }

  const selfClosing = reader.consume("/>") || VOID_TAGS.has(name);
  if (!selfClosing && !reader.consume(">")) {
    return { type: "element", name, attrs, children: [] };
  }
  if (selfClosing) {
    reader.consume(">");
    return { type: "element", name, attrs, children: [] };
  }

  if (DROP_WITH_CONTENT.has(name)) {
    skipUntilClose(reader, name);
    return { type: "element", name, attrs, children: [] };
  }

  return {
    type: "element",
    name,
    attrs,
    children: parseNodes(reader, name, depth + 1),
  };
}

function sanitizeNodes(nodes: HtmlNode[], depth: number): HtmlNode[] {
  if (depth > MAX_NESTING_DEPTH) {
    throw new Error("Rich text nesting is too deep");
  }

  const safe: HtmlNode[] = [];

  for (const node of nodes) {
    if (node.type === "text") {
      const value = decodeEntities(node.value);
      if (value) {
        safe.push({ type: "text", value });
      }
      continue;
    }

    if (DROP_WITH_CONTENT.has(node.name)) {
      continue;
    }

    const children = sanitizeNodes(node.children, depth + 1);
    if (!ALLOWED_TAGS.has(node.name)) {
      safe.push(...children);
      continue;
    }

    if (node.name === "p" && isEmptyParagraph(children)) {
      safe.push({ type: "element", name: "br", attrs: {}, children: [] });
      continue;
    }

    if (node.name === "a") {
      const href = safeHref(node.attrs.href);
      if (!href) {
        safe.push(...children);
        continue;
      }
      safe.push({
        type: "element",
        name: "a",
        attrs: linkAttributes(href),
        children,
      });
      continue;
    }

    safe.push({
      type: "element",
      name: node.name,
      attrs: node.name === "ol" ? orderedListAttributes(node.attrs.start) : {},
      children: VOID_TAGS.has(node.name) ? [] : children,
    });
  }

  return safe;
}

function serializeNodes(nodes: HtmlNode[]): string {
  return nodes.map(serializeNode).join("");
}

function serializeNode(node: HtmlNode): string {
  if (node.type === "text") {
    return escapeText(node.value);
  }

  if (VOID_TAGS.has(node.name)) {
    return `<${node.name}>`;
  }

  const attrs = Object.entries(node.attrs)
    .map(([name, value]) => ` ${name}="${escapeAttribute(value)}"`)
    .join("");
  return `<${node.name}${attrs}>${serializeNodes(node.children)}</${node.name}>`;
}

function splitRootSections(html: string): string[] {
  const sections: string[] = [];
  let depth = 0;
  let start = 0;
  let index = 0;

  while (index < html.length) {
    if (html[index] !== "<") {
      index += 1;
      continue;
    }

    if (depth === 0 && html.startsWith("<hr>", index)) {
      sections.push(html.slice(start, index));
      index += 4;
      start = index;
      continue;
    }

    const closing = html.startsWith("</", index);
    const nameStart = index + (closing ? 2 : 1);
    let nameEnd = nameStart;
    while (nameEnd < html.length && /[a-z0-9]/i.test(html[nameEnd] ?? "")) {
      nameEnd += 1;
    }
    const name = html.slice(nameStart, nameEnd).toLowerCase();
    const tagEnd = html.indexOf(">", index);
    if (tagEnd < 0) {
      break;
    }

    if (!VOID_TAGS.has(name)) {
      depth += closing ? -1 : 1;
      if (depth < 0) {
        depth = 0;
      }
    }

    index = tagEnd + 1;
  }

  sections.push(html.slice(start));
  return sections;
}

function trimSectionBreaks(html: string): string {
  return html
    .replace(/^(?:<br>)+/, "")
    .replace(/(?:<br>)+$/, "")
    .trim();
}

function isEmptyParagraph(children: HtmlNode[]): boolean {
  return children.every((child) => {
    if (child.type === "text") {
      return child.value.trim().length === 0;
    }
    return child.name === "br" || isEmptyParagraph(child.children);
  });
}

function safeHref(value: string | undefined): string | null {
  if (!value) {
    return null;
  }

  const decoded = decodeEntities(value).trim();
  if (!decoded || UNSAFE_HREF_CHARS.test(decoded) || decoded.startsWith("//")) {
    return null;
  }

  if (
    decoded.startsWith("#") ||
    decoded.startsWith("/") ||
    decoded.startsWith("./") ||
    decoded.startsWith("../")
  ) {
    return decoded;
  }

  try {
    const url = new URL(decoded);
    if (
      url.protocol === "http:" ||
      url.protocol === "https:" ||
      url.protocol === "mailto:"
    ) {
      return decoded;
    }
    return null;
  } catch {
    return decoded.includes(":") ? null : decoded;
  }
}

function orderedListAttributes(
  start: string | undefined,
): Record<string, string> {
  if (!start) {
    return {};
  }

  const decoded = decodeEntities(start).trim();
  if (!/^-?\d+$/.test(decoded)) {
    return {};
  }

  const value = Number.parseInt(decoded, 10);
  if (!Number.isInteger(value) || value < -2147483648 || value > 2147483647) {
    return {};
  }

  return { start: String(value) };
}

function linkAttributes(href: string): Record<string, string> {
  const attrs: Record<string, string> = { href };
  if (/^https?:/i.test(href)) {
    attrs.rel = "noopener noreferrer";
    attrs.target = "_blank";
  }
  return attrs;
}

function skipIgnorable(reader: Reader): void {
  while (!reader.done) {
    if (reader.startsWith("<!--")) {
      const end = reader.source.indexOf("-->", reader.index + 4);
      reader.index = end < 0 ? reader.source.length : end + 3;
      continue;
    }
    if (reader.startsWith("<!")) {
      const end = reader.source.indexOf(">", reader.index + 2);
      reader.index = end < 0 ? reader.source.length : end + 1;
      continue;
    }
    break;
  }
}

function skipUntilClose(reader: Reader, name: string): void {
  const close = `</${name}`;
  const lower = reader.source.toLowerCase();
  const index = lower.indexOf(close, reader.index);
  if (index < 0) {
    reader.index = reader.source.length;
    return;
  }
  reader.index = index;
  consumeCloseTag(reader);
}

function peekCloseName(reader: Reader): string {
  const start = reader.index + 2;
  let index = start;
  while (
    index < reader.source.length &&
    /[A-Za-z0-9_.:-]/.test(reader.source[index] ?? "")
  ) {
    index += 1;
  }
  return reader.source.slice(start, index).toLowerCase();
}

function consumeCloseTag(reader: Reader): void {
  if (!reader.startsWith("</")) {
    return;
  }
  reader.advance(2);
  if (/[A-Za-z_:]/.test(reader.peek())) {
    readName(reader);
  }
  skipWhitespace(reader);
  reader.consume(">");
}

function isTagStart(reader: Reader): boolean {
  const next = reader.source[reader.index + 1] ?? "";
  return next === "/" || next === "!" || /[A-Za-z]/.test(next);
}

function readName(reader: Reader): string {
  const start = reader.index;
  if (!/[A-Za-z_:]/.test(reader.peek())) {
    return "";
  }
  reader.advance();
  while (/[A-Za-z0-9_.:-]/.test(reader.peek())) {
    reader.advance();
  }
  return reader.source.slice(start, reader.index);
}

function readAttributeValue(reader: Reader): string {
  const quote = reader.peek();
  if (quote === '"' || quote === "'") {
    reader.advance();
    const start = reader.index;
    while (!reader.done && reader.peek() !== quote) {
      reader.advance();
    }
    const value = reader.source.slice(start, reader.index);
    reader.consume(quote);
    return value;
  }

  const start = reader.index;
  while (
    !reader.done &&
    !isWhitespace(reader.peek()) &&
    reader.peek() !== ">" &&
    !reader.startsWith("/>")
  ) {
    reader.advance();
  }
  return reader.source.slice(start, reader.index);
}

function readText(reader: Reader): string {
  const start = reader.index;
  while (!reader.done && reader.peek() !== "<") {
    reader.advance();
  }
  return reader.source.slice(start, reader.index);
}

function decodeEntities(value: string): string {
  return value.replace(
    /&(#x[0-9a-f]{1,6}|#\d{1,7}|[A-Za-z][A-Za-z0-9]*);?/gi,
    (entity, body: string) => {
      if (body[0] === "#") {
        const token = body.toLowerCase();
        if (token.startsWith("#x")) {
          return codePoint(Number.parseInt(token.slice(2), 16)) ?? entity;
        }
        return codePoint(Number.parseInt(token.slice(1), 10)) ?? entity;
      }
      if (!entity.endsWith(";")) {
        return entity;
      }
      return HTML_NAMED_ENTITIES[body] ?? entity;
    },
  );
}

function codePoint(code: number): string | null {
  if (
    !Number.isInteger(code) ||
    code <= 0 ||
    code > 0x10ffff ||
    (code >= 0xd800 && code <= 0xdfff)
  ) {
    return null;
  }
  return String.fromCodePoint(code);
}

function escapeAttribute(value: string): string {
  return escapeText(value).replace(/"/g, "&quot;");
}

function escapeText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function skipWhitespace(reader: Reader): void {
  while (isWhitespace(reader.peek())) {
    reader.advance();
  }
}

function isWhitespace(value: string): boolean {
  return (
    value === " " ||
    value === "\n" ||
    value === "\r" ||
    value === "\t" ||
    value === "\f"
  );
}

class Reader {
  index = 0;

  constructor(readonly source: string) {}

  get done(): boolean {
    return this.index >= this.source.length;
  }

  peek(): string {
    return this.source[this.index] ?? "";
  }

  startsWith(value: string): boolean {
    return this.source.startsWith(value, this.index);
  }

  consume(value: string): boolean {
    if (!this.startsWith(value)) {
      return false;
    }
    this.index += value.length;
    return true;
  }

  advance(count = 1): void {
    this.index = Math.min(this.source.length, this.index + count);
  }
}
