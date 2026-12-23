package com.phangwilly.portfolio.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.phangwilly.portfolio.dto.ExperiencePublicLocale;
import com.phangwilly.portfolio.dto.ProjectPublicLocale;
import com.phangwilly.portfolio.model.Experience;
import com.phangwilly.portfolio.model.Project;
import org.junit.jupiter.api.Test;

class RichTextSanitizerTest {

  @Test
  void keepsEditorMarkupAndDropsScripts() {
    assertThat(RichTextSanitizer.sanitize("<h3>Objectifs</h3><p><strong>Front</strong></p>"))
      .isEqualTo("<h3>Objectifs</h3><p><strong>Front</strong></p>");
    assertThat(RichTextSanitizer.sanitize("<p>Safe</p><script>alert(1)</script>"))
      .isEqualTo("<p>Safe</p>");
    assertThat(RichTextSanitizer.sanitize("<img src=x onerror=alert(1)><p>Ok</p>"))
      .isEqualTo("<p>Ok</p>");
  }

  @Test
  void dropsUnsafeAndObfuscatedLinks() {
    assertThat(RichTextSanitizer.sanitize("<a href=\"javascript:alert(1)\">x</a>")).isEqualTo("x");
    assertThat(RichTextSanitizer.sanitize("<a href=\"java&#x09;script:alert(1)\">x</a>")).isEqualTo("x");
    assertThat(RichTextSanitizer.sanitize("<a href=\"//evil.example/x\">x</a>")).isEqualTo("x");
    assertThat(RichTextSanitizer.sanitize("<a href=\"/\\\\evil.example\">x</a>")).isEqualTo("x");
    assertThat(RichTextSanitizer.sanitize("<a href=\"https://example.com\">Site</a>"))
      .isEqualTo("<a href=\"https://example.com\" rel=\"noopener noreferrer\" target=\"_blank\">Site</a>");
  }

  @Test
  void publicProjectAndExperienceLocalesSanitizeStoredHtml() {
    Project project = new Project(
      "Title",
      "geolock",
      "Description",
      "<p>Safe</p><script>alert(1)</script>",
      "https://example.com",
      "https://github.com/example/geolock",
      null,
      "Alt",
      "fr"
    );
    Experience experience = new Experience(
      java.util.UUID.randomUUID(),
      "dit",
      (short) 2024,
      (short) 2025,
      "Role",
      "Company",
      "Summary",
      "<p>Mission</p><script>alert(1)</script>",
      null,
      "fr"
    );

    assertThat(ProjectPublicLocale.from(project).content()).isEqualTo("<p>Safe</p>");
    assertThat(ExperiencePublicLocale.from(experience).content()).isEqualTo("<p>Mission</p>");
  }

  @Test
  void keepsTagFreeEntitiesStableAcrossSanitizationPasses() {
    assertThat(RichTextSanitizer.sanitize("R&D")).isEqualTo("R&amp;D");
    assertThat(RichTextSanitizer.sanitize("R&amp;D")).isEqualTo("R&amp;D");
    assertThat(RichTextSanitizer.sanitize(RichTextSanitizer.sanitize("R&D"))).isEqualTo("R&amp;D");
  }

  @Test
  void preservesValidatedOrderedListStart() {
    assertThat(RichTextSanitizer.sanitize("<ol start=\"4\"><li><p>Fourth step</p></li></ol>"))
      .isEqualTo("<ol start=\"4\"><li><p>Fourth step</p></li></ol>");
    assertThat(RichTextSanitizer.sanitize("<ol start=\"nope\"><li>x</li></ol>"))
      .isEqualTo("<ol><li>x</li></ol>");
  }

  @Test
  void decodesNamedEntitiesBeforeEscapingText() {
    assertThat(RichTextSanitizer.sanitize("<p>Cr&eacute;ation &copy; 2026</p>"))
      .isEqualTo("<p>Cr\u00e9ation \u00a9 2026</p>");
    assertThat(RichTextSanitizer.sanitize("<p>D&eacute;veloppement &frac12;</p>"))
      .isEqualTo("<p>D\u00e9veloppement \u00bd</p>");
    assertThat(RichTextSanitizer.sanitize(RichTextSanitizer.sanitize("<p>Cr&eacute;ation &copy; 2026</p>")))
      .isEqualTo("<p>Cr\u00e9ation \u00a9 2026</p>");
  }
}
