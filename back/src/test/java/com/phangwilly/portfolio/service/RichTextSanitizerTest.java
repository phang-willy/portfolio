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
}
