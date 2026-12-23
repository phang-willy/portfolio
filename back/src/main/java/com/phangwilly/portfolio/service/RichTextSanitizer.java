package com.phangwilly.portfolio.service;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Allowlists editor HTML stored for projects and experiences.
 * The public site sanitizes again on render; this keeps persisted markup safe for every client.
 */
public final class RichTextSanitizer {

  private static final Set<String> ALLOWED_TAGS = Set.of(
    "a", "b", "blockquote", "br", "code", "em", "h1", "h2", "h3", "h4", "h5", "h6",
    "hr", "i", "li", "ol", "p", "pre", "s", "strike", "strong", "u", "ul"
  );
  private static final Set<String> VOID_TAGS = Set.of("br", "hr");
  private static final Set<String> DROP_WITH_CONTENT = Set.of(
    "base", "button", "embed", "form", "head", "iframe", "input", "link", "math", "meta",
    "noscript", "object", "option", "script", "select", "style", "svg", "template",
    "textarea", "title"
  );
  private static final int MAX_NESTING_DEPTH = 40;
  private static final Pattern ENTITY = Pattern.compile(
    "&(#x[0-9a-f]{1,6}|#\\d{1,7}|[A-Za-z][A-Za-z0-9]*);?",
    Pattern.CASE_INSENSITIVE
  );
  private static final Pattern ORDERED_LIST_START = Pattern.compile("-?\\d+");
  private static final Pattern UNSAFE_HREF_CHARS = Pattern.compile(
    "[\\u0000-\\u0020\\u007F-\\u009F\\u00A0\\u1680\\u180E\\u2000-\\u200F\\u2028-\\u202F\\u205F\\u2060\\u3000\\uFEFF\\\\<>\"']"
  );
  private static final Pattern PLAIN_BREAK = Pattern.compile("<br\\s*/?>", Pattern.CASE_INSENSITIVE);
  private static final Pattern PLAIN_BLOCK_END = Pattern.compile(
    "</(p|h[1-6]|li|blockquote|div|tr)>",
    Pattern.CASE_INSENSITIVE
  );
  private static final Pattern PLAIN_HR = Pattern.compile("<hr\\s*/?>", Pattern.CASE_INSENSITIVE);
  private static final Pattern PLAIN_TAG = Pattern.compile("<[^>]+>");

  private RichTextSanitizer() {
  }

  public static String sanitize(String value) {
    if (value == null || value.trim().isEmpty()) {
      return "";
    }

    String source = value.trim();
    if (!source.contains("<")) {
      return escapeText(decodeEntities(source));
    }

    try {
      return serializeNodes(sanitizeNodes(parseFragment(source), 0));
    } catch (RuntimeException exception) {
      return escapeText(plainTextFromHtml(source));
    }
  }

  public static String sanitizeNullable(String value) {
    String sanitized = sanitize(value);
    return sanitized.isEmpty() ? null : sanitized;
  }

  static String plainTextFromHtml(String value) {
    if (value == null || value.isEmpty()) {
      return "";
    }

    String text = PLAIN_TAG.matcher(
      PLAIN_HR.matcher(
        PLAIN_BLOCK_END.matcher(
          PLAIN_BREAK.matcher(value).replaceAll("\n")
        ).replaceAll("\n")
      ).replaceAll("\n")
    ).replaceAll("");

    return decodeEntities(text)
      .replace("\u00a0", " ")
      .replaceAll("\n{3,}", "\n\n")
      .trim();
  }

  private static List<HtmlNode> parseFragment(String source) {
    return parseNodes(new Reader(source), null, 0);
  }

  private static List<HtmlNode> parseNodes(Reader reader, String closing, int depth) {
    if (depth > MAX_NESTING_DEPTH) {
      throw new IllegalStateException("Rich text nesting is too deep");
    }

    List<HtmlNode> nodes = new ArrayList<>();
    while (!reader.done()) {
      skipIgnorable(reader);
      if (reader.done()) {
        break;
      }

      if (reader.startsWith("</")) {
        String closeName = peekCloseName(reader);
        if (closing != null && closeName.equals(closing)) {
          consumeCloseTag(reader);
          return nodes;
        }
        consumeCloseTag(reader);
        continue;
      }

      if (reader.peek() == '<' && isTagStart(reader)) {
        HtmlNode element = parseElement(reader, depth);
        if (element != null) {
          nodes.add(element);
        }
        continue;
      }

      String text = readText(reader);
      if (!text.isEmpty()) {
        nodes.add(HtmlNode.text(text));
      } else if (reader.peek() == '<') {
        nodes.add(HtmlNode.text("<"));
        reader.advance();
      }
    }
    return nodes;
  }

  private static HtmlNode parseElement(Reader reader, int depth) {
    if (!reader.consume("<")) {
      return null;
    }

    String name = readName(reader).toLowerCase(Locale.ROOT);
    Map<String, String> attrs = new LinkedHashMap<>();
    while (!reader.done()) {
      skipWhitespace(reader);
      if (reader.startsWith("/>") || reader.peek() == '>') {
        break;
      }
      if (!isNameStart(reader.peek())) {
        reader.advance();
        continue;
      }
      String attributeName = readName(reader).toLowerCase(Locale.ROOT);
      skipWhitespace(reader);
      String rawValue = "";
      if (reader.consume("=")) {
        skipWhitespace(reader);
        rawValue = readAttributeValue(reader);
      }
      attrs.put(attributeName, rawValue);
    }

    boolean selfClosing = reader.consume("/>") || VOID_TAGS.contains(name);
    if (!selfClosing && !reader.consume(">")) {
      return HtmlNode.element(name, attrs, List.of());
    }
    if (selfClosing) {
      reader.consume(">");
      return HtmlNode.element(name, attrs, List.of());
    }
    if (DROP_WITH_CONTENT.contains(name)) {
      skipUntilClose(reader, name);
      return HtmlNode.element(name, attrs, List.of());
    }
    return HtmlNode.element(name, attrs, parseNodes(reader, name, depth + 1));
  }

  private static List<HtmlNode> sanitizeNodes(List<HtmlNode> nodes, int depth) {
    if (depth > MAX_NESTING_DEPTH) {
      throw new IllegalStateException("Rich text nesting is too deep");
    }

    List<HtmlNode> safe = new ArrayList<>();
    for (HtmlNode node : nodes) {
      if (node.text) {
        String value = decodeEntities(node.value);
        if (!value.isEmpty()) {
          safe.add(HtmlNode.text(value));
        }
        continue;
      }
      if (DROP_WITH_CONTENT.contains(node.name)) {
        continue;
      }

      List<HtmlNode> children = sanitizeNodes(node.children, depth + 1);
      if (!ALLOWED_TAGS.contains(node.name)) {
        safe.addAll(children);
        continue;
      }
      if ("p".equals(node.name) && isEmptyParagraph(children)) {
        safe.add(HtmlNode.element("br", Map.of(), List.of()));
        continue;
      }
      if ("a".equals(node.name)) {
        String href = safeHref(node.attrs.get("href"));
        if (href == null) {
          safe.addAll(children);
          continue;
        }
        safe.add(HtmlNode.element("a", linkAttributes(href), children));
        continue;
      }
      if ("ol".equals(node.name)) {
        safe.add(HtmlNode.element(
          node.name,
          orderedListAttributes(node.attrs.get("start")),
          children
        ));
        continue;
      }
      safe.add(HtmlNode.element(
        node.name,
        Map.of(),
        VOID_TAGS.contains(node.name) ? List.of() : children
      ));
    }
    return safe;
  }

  private static String serializeNodes(List<HtmlNode> nodes) {
    StringBuilder html = new StringBuilder();
    for (HtmlNode node : nodes) {
      html.append(serializeNode(node));
    }
    return html.toString();
  }

  private static String serializeNode(HtmlNode node) {
    if (node.text) {
      return escapeText(node.value);
    }
    if (VOID_TAGS.contains(node.name)) {
      return "<" + node.name + ">";
    }
    StringBuilder attrs = new StringBuilder();
    for (Map.Entry<String, String> entry : node.attrs.entrySet()) {
      attrs.append(' ')
        .append(entry.getKey())
        .append("=\"")
        .append(escapeAttribute(entry.getValue()))
        .append('"');
    }
    return "<" + node.name + attrs + ">" + serializeNodes(node.children) + "</" + node.name + ">";
  }

  private static boolean isEmptyParagraph(List<HtmlNode> children) {
    for (HtmlNode child : children) {
      if (child.text) {
        if (!child.value.trim().isEmpty()) {
          return false;
        }
        continue;
      }
      if (!"br".equals(child.name) && !isEmptyParagraph(child.children)) {
        return false;
      }
    }
    return true;
  }

  private static String safeHref(String value) {
    if (value == null) {
      return null;
    }
    String decoded = decodeEntities(value).trim();
    if (decoded.isEmpty() || UNSAFE_HREF_CHARS.matcher(decoded).find() || decoded.startsWith("//")) {
      return null;
    }
    if (
      decoded.startsWith("#")
        || decoded.startsWith("/")
        || decoded.startsWith("./")
        || decoded.startsWith("../")
    ) {
      return decoded;
    }
    try {
      URI uri = new URI(decoded);
      String scheme = uri.getScheme();
      if (scheme == null) {
        return decoded.contains(":") ? null : decoded;
      }
      String protocol = scheme.toLowerCase(Locale.ROOT);
      if (protocol.equals("http") || protocol.equals("https") || protocol.equals("mailto")) {
        return decoded;
      }
      return null;
    } catch (URISyntaxException exception) {
      return decoded.contains(":") ? null : decoded;
    }
  }

  private static Map<String, String> orderedListAttributes(String start) {
    if (start == null) {
      return Map.of();
    }
    String decoded = decodeEntities(start).trim();
    if (!ORDERED_LIST_START.matcher(decoded).matches()) {
      return Map.of();
    }
    try {
      return Map.of("start", Integer.toString(Integer.parseInt(decoded)));
    } catch (NumberFormatException exception) {
      return Map.of();
    }
  }

  private static Map<String, String> linkAttributes(String href) {
    Map<String, String> attrs = new LinkedHashMap<>();
    attrs.put("href", href);
    String lower = href.toLowerCase(Locale.ROOT);
    if (lower.startsWith("http:") || lower.startsWith("https:")) {
      attrs.put("rel", "noopener noreferrer");
      attrs.put("target", "_blank");
    }
    return attrs;
  }

  private static void skipIgnorable(Reader reader) {
    while (!reader.done()) {
      if (reader.startsWith("<!--")) {
        int end = reader.source.indexOf("-->", reader.index + 4);
        reader.index = end < 0 ? reader.source.length() : end + 3;
        continue;
      }
      if (reader.startsWith("<!")) {
        int end = reader.source.indexOf('>', reader.index + 2);
        reader.index = end < 0 ? reader.source.length() : end + 1;
        continue;
      }
      break;
    }
  }

  private static void skipUntilClose(Reader reader, String name) {
    String close = "</" + name;
    int index = reader.source.toLowerCase(Locale.ROOT).indexOf(close, reader.index);
    if (index < 0) {
      reader.index = reader.source.length();
      return;
    }
    reader.index = index;
    consumeCloseTag(reader);
  }

  private static String peekCloseName(Reader reader) {
    int start = reader.index + 2;
    int index = start;
    while (index < reader.source.length() && isNameChar(reader.source.charAt(index))) {
      index += 1;
    }
    return reader.source.substring(start, index).toLowerCase(Locale.ROOT);
  }

  private static void consumeCloseTag(Reader reader) {
    if (!reader.startsWith("</")) {
      return;
    }
    reader.advance(2);
    if (isNameStart(reader.peek())) {
      readName(reader);
    }
    skipWhitespace(reader);
    reader.consume(">");
  }

  private static boolean isTagStart(Reader reader) {
    char next = reader.source.length() > reader.index + 1 ? reader.source.charAt(reader.index + 1) : 0;
    return next == '/' || next == '!' || isAsciiLetter(next);
  }

  private static String readName(Reader reader) {
    int start = reader.index;
    if (!isNameStart(reader.peek())) {
      return "";
    }
    reader.advance();
    while (isNameChar(reader.peek())) {
      reader.advance();
    }
    return reader.source.substring(start, reader.index);
  }

  private static String readAttributeValue(Reader reader) {
    char quote = reader.peek();
    if (quote == '"' || quote == '\'') {
      reader.advance();
      int start = reader.index;
      while (!reader.done() && reader.peek() != quote) {
        reader.advance();
      }
      String value = reader.source.substring(start, reader.index);
      reader.consume(String.valueOf(quote));
      return value;
    }
    int start = reader.index;
    while (
      !reader.done()
        && !isWhitespace(reader.peek())
        && reader.peek() != '>'
        && !reader.startsWith("/>")
    ) {
      reader.advance();
    }
    return reader.source.substring(start, reader.index);
  }

  private static String readText(Reader reader) {
    int start = reader.index;
    while (!reader.done() && reader.peek() != '<') {
      reader.advance();
    }
    return reader.source.substring(start, reader.index);
  }

  private static String decodeEntities(String value) {
    Matcher matcher = ENTITY.matcher(value);
    StringBuilder decoded = new StringBuilder();
    while (matcher.find()) {
      String entity = matcher.group();
      String body = matcher.group(1);
      String replacement = entity;
      if (body.regionMatches(true, 0, "#x", 0, 2)) {
        String code = codePoint(Integer.parseInt(body.substring(2), 16));
        replacement = code == null ? entity : code;
      } else if (body.startsWith("#")) {
        String code = codePoint(Integer.parseInt(body.substring(1), 10));
        replacement = code == null ? entity : code;
      } else if (entity.endsWith(";")) {
        String named = HtmlNamedEntities.lookup(body);
        replacement = named == null ? entity : named;
      }
      matcher.appendReplacement(decoded, Matcher.quoteReplacement(replacement));
    }
    matcher.appendTail(decoded);
    return decoded.toString();
  }

  private static String codePoint(int code) {
    if (code <= 0 || code > 0x10FFFF || (code >= 0xD800 && code <= 0xDFFF)) {
      return null;
    }
    return new String(Character.toChars(code));
  }

  private static String escapeAttribute(String value) {
    return escapeText(value).replace("\"", "&quot;");
  }

  private static String escapeText(String value) {
    return value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
  }

  private static void skipWhitespace(Reader reader) {
    while (isWhitespace(reader.peek())) {
      reader.advance();
    }
  }

  private static boolean isWhitespace(char value) {
    return value == ' ' || value == '\n' || value == '\r' || value == '\t' || value == '\f';
  }

  private static boolean isAsciiLetter(char value) {
    return (value >= 'A' && value <= 'Z') || (value >= 'a' && value <= 'z');
  }

  private static boolean isNameStart(char value) {
    return isAsciiLetter(value) || value == '_' || value == ':';
  }

  private static boolean isNameChar(char value) {
    return isNameStart(value) || (value >= '0' && value <= '9') || value == '.' || value == '-';
  }

  private static final class HtmlNode {
    private final boolean text;
    private final String value;
    private final String name;
    private final Map<String, String> attrs;
    private final List<HtmlNode> children;

    private HtmlNode(
      boolean text,
      String value,
      String name,
      Map<String, String> attrs,
      List<HtmlNode> children
    ) {
      this.text = text;
      this.value = value;
      this.name = name;
      this.attrs = attrs;
      this.children = children;
    }

    private static HtmlNode text(String value) {
      return new HtmlNode(true, value, "", Map.of(), List.of());
    }

    private static HtmlNode element(String name, Map<String, String> attrs, List<HtmlNode> children) {
      return new HtmlNode(false, "", name, attrs, children);
    }
  }

  private static final class Reader {
    private final String source;
    private int index;

    private Reader(String source) {
      this.source = source;
    }

    private boolean done() {
      return index >= source.length();
    }

    private char peek() {
      return done() ? 0 : source.charAt(index);
    }

    private boolean startsWith(String value) {
      return source.startsWith(value, index);
    }

    private boolean consume(String value) {
      if (!startsWith(value)) {
        return false;
      }
      index += value.length();
      return true;
    }

    private void advance() {
      advance(1);
    }

    private void advance(int count) {
      index = Math.min(source.length(), index + count);
    }
  }
}
