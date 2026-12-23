import { describe, expect, it } from "vitest";

import {
  hasRichTextContent,
  plainTextFromHtml,
  richTextSections,
  sanitizeRichTextHtml,
} from "@/lib/rich-text";

describe("plainTextFromHtml", () => {
  it("keeps readable text from headings, lists, and rules", () => {
    expect(
      plainTextFromHtml(
        "<h3>Objectifs</h3><ul><li><p>Un</p></li><li><p>Deux</p></li></ul><hr><p>Suite</p>",
      ),
    ).toBe("Objectifs\nUn\n\nDeux\n\nSuite");
  });
});

describe("sanitizeRichTextHtml", () => {
  it("keeps editor markup used on project pages", () => {
    expect(
      sanitizeRichTextHtml(
        "<h3>Objectifs</h3><ul><li><p>Un</p></li></ul><p><strong>Front</strong></p>",
      ),
    ).toBe(
      "<h3>Objectifs</h3><ul><li><p>Un</p></li></ul><p><strong>Front</strong></p>",
    );
    expect(
      sanitizeRichTextHtml("<h4>Detail</h4><h5>Note</h5><h6>Meta</h6>"),
    ).toBe("<h4>Detail</h4><h5>Note</h5><h6>Meta</h6>");
  });

  it("renders empty paragraphs as line breaks", () => {
    expect(sanitizeRichTextHtml("<p>Avant</p><p></p><p>Apres</p>")).toBe(
      "<p>Avant</p><br><p>Apres</p>",
    );
    expect(sanitizeRichTextHtml("<p>Avant</p><p><br></p><p>Apres</p>")).toBe(
      "<p>Avant</p><br><p>Apres</p>",
    );
  });

  it("drops scripts and unsafe links", () => {
    expect(
      sanitizeRichTextHtml(
        '<p>Safe</p><script>alert(1)</script><p><a href="javascript:alert(1)">x</a></p>',
      ),
    ).toBe("<p>Safe</p><p>x</p>");
    expect(
      sanitizeRichTextHtml('<p><a href="java&#x09;script:alert(1)">x</a></p>'),
    ).toBe("<p>x</p>");
  });

  it("keeps http links and marks them as external", () => {
    expect(
      sanitizeRichTextHtml('<p><a href="https://example.com">Site</a></p>'),
    ).toBe(
      '<p><a href="https://example.com" rel="noopener noreferrer" target="_blank">Site</a></p>',
    );
  });

  it("drops event handlers, embeds, and encoded javascript urls", () => {
    expect(
      sanitizeRichTextHtml(
        '<p onclick="alert(1)">Safe</p><img src=x onerror=alert(1)>',
      ),
    ).toBe("<p>Safe</p>");
    expect(
      sanitizeRichTextHtml(
        '<iframe srcdoc="<script>alert(1)</script>"></iframe><p>Ok</p>',
      ),
    ).toBe("<p>Ok</p>");
    expect(
      sanitizeRichTextHtml('<a href="java&#x09;script:alert(1)">x</a>'),
    ).toBe("x");
    expect(
      sanitizeRichTextHtml('<a href="java\u2028script:alert(1)">x</a>'),
    ).toBe("x");
    expect(sanitizeRichTextHtml('<a href="java\tscript:alert(1)">x</a>')).toBe(
      "x",
    );
  });

  it("drops protocol-relative, backslash, and file-like links", () => {
    expect(sanitizeRichTextHtml('<a href="//evil.example/x">x</a>')).toBe("x");
    expect(sanitizeRichTextHtml('<a href="/\\\\evil.example">x</a>')).toBe("x");
    expect(sanitizeRichTextHtml('<a href="\\\\evil.example">x</a>')).toBe("x");
    expect(sanitizeRichTextHtml('<a href="data:text/html,hi">x</a>')).toBe("x");
  });

  it("falls back to escaped text when markup is nested too deeply", () => {
    const nested = `${"<b>".repeat(50)}x${"</b>".repeat(50)}`;
    expect(sanitizeRichTextHtml(nested)).toBe("x");
  });

  it("keeps tag-free entities stable across sanitization passes", () => {
    expect(sanitizeRichTextHtml("R&D")).toBe("R&amp;D");
    expect(sanitizeRichTextHtml("R&amp;D")).toBe("R&amp;D");
    expect(sanitizeRichTextHtml(sanitizeRichTextHtml("R&D"))).toBe("R&amp;D");
  });

  it("preserves a validated ordered-list start attribute", () => {
    expect(
      sanitizeRichTextHtml('<ol start="4"><li><p>Fourth step</p></li></ol>'),
    ).toBe('<ol start="4"><li><p>Fourth step</p></li></ol>');
    expect(sanitizeRichTextHtml('<ol start="nope"><li>x</li></ol>')).toBe(
      "<ol><li>x</li></ol>",
    );
  });

  it("decodes named entities before escaping text", () => {
    expect(sanitizeRichTextHtml("<p>Cr&eacute;ation &copy; 2026</p>")).toBe(
      "<p>Création © 2026</p>",
    );
    expect(sanitizeRichTextHtml("<p>D&eacute;veloppement &frac12;</p>")).toBe(
      "<p>Développement ½</p>",
    );
    expect(
      sanitizeRichTextHtml(
        sanitizeRichTextHtml("<p>Cr&eacute;ation &copy; 2026</p>"),
      ),
    ).toBe("<p>Création © 2026</p>");
  });

  it("turns tag-free line breaks into html breaks", () => {
    expect(sanitizeRichTextHtml("Para 1\n\nPara 2")).toBe(
      "Para 1<br><br>Para 2",
    );
    expect(sanitizeRichTextHtml("Para 1\r\nPara 2")).toBe("Para 1<br>Para 2");
  });
});

describe("richTextSections", () => {
  it("splits content on each horizontal rule", () => {
    expect(
      richTextSections(
        "<p>Intro</p><p></p><hr><p></p><h3>Objectifs</h3><ul><li><p>Un</p></li></ul><hr><h3>Suite</h3>",
      ),
    ).toEqual([
      "<p>Intro</p>",
      "<h3>Objectifs</h3><ul><li><p>Un</p></li></ul>",
      "<h3>Suite</h3>",
    ]);
  });

  it("keeps empty paragraphs inside a section as line breaks", () => {
    expect(
      richTextSections("<p>Intro</p><p></p><p>Suite</p><hr><h3>Objectifs</h3>"),
    ).toEqual(["<p>Intro</p><br><p>Suite</p>", "<h3>Objectifs</h3>"]);
  });

  it("treats empty editor markup as no content", () => {
    expect(hasRichTextContent("<p></p>")).toBe(false);
    expect(richTextSections("<p></p><hr><p><br></p>")).toEqual([]);
  });

  it("splits only on a root horizontal rule", () => {
    expect(
      richTextSections("<p>before<hr>after</p><hr><h3>Suite</h3>"),
    ).toEqual(["<p>before<hr>after</p>", "<h3>Suite</h3>"]);
    expect(
      richTextSections(
        '<a href="https://example.com">click<hr>me</a><hr><p>Suite</p>',
      ),
    ).toEqual([
      '<a href="https://example.com" rel="noopener noreferrer" target="_blank">click<hr>me</a>',
      "<p>Suite</p>",
    ]);
  });

  it("strips scripts before splitting sections", () => {
    expect(
      richTextSections("<p>Intro</p><hr><script>alert(1)</script><p>Suite</p>"),
    ).toEqual(["<p>Intro</p>", "<p>Suite</p>"]);
  });

  it("keeps plain-text paragraph breaks", () => {
    expect(richTextSections("Intro\n\nSuite")).toEqual(["Intro<br><br>Suite"]);
  });
});
