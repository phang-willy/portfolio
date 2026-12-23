package com.phangwilly.portfolio.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.phangwilly.portfolio.config.CvProperties;
import com.phangwilly.portfolio.dto.CvAdminItem;
import com.phangwilly.portfolio.exception.ApiException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;

class CvStorageServiceTest {

  private static final byte[] PDF = "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n"
    .getBytes(StandardCharsets.US_ASCII);

  @TempDir
  Path uploadDir;

  private CvStorageService service;

  @BeforeEach
  void setUp() {
    service = new CvStorageService(properties(uploadDir, 1024));
  }

  @Test
  void storeWritesCanonicalFrenchAndEnglishFilenames() throws Exception {
    CvAdminItem french = service.store("fr", pdf("resume.pdf"));
    CvAdminItem english = service.store("EN", pdf("english.pdf"));

    assertThat(french.filename()).isEqualTo("CV-PHANG-WILLY.pdf");
    assertThat(english.filename()).isEqualTo("CV-PHANG-WILLY-EN.pdf");
    assertThat(french.stored()).isTrue();
    assertThat(Files.readAllBytes(uploadDir.resolve("CV-PHANG-WILLY.pdf"))).containsExactly(PDF);
    assertThat(Files.readAllBytes(uploadDir.resolve("CV-PHANG-WILLY-EN.pdf"))).containsExactly(PDF);
  }

  @Test
  void storeReplacesAnExistingCv() throws Exception {
    service.store("fr", pdf("first.pdf"));
    byte[] replacement = "%PDF-1.4\n% replaced\n%%EOF\n".getBytes(StandardCharsets.US_ASCII);

    service.store("fr", new MockMultipartFile("file", "second.pdf", "application/pdf", replacement));

    assertThat(Files.readAllBytes(uploadDir.resolve("CV-PHANG-WILLY.pdf"))).containsExactly(replacement);
  }

  @Test
  void listReportsDefaultWhenNothingIsStored() {
    assertThat(service.list())
      .extracting(CvAdminItem::stored)
      .containsExactly(false, false);
    assertThat(service.list())
      .extracting(CvAdminItem::filename)
      .containsExactly("CV-PHANG-WILLY.pdf", "CV-PHANG-WILLY-EN.pdf");
  }

  @Test
  void deleteRemovesTheStoredFile() {
    service.store("en", pdf("english.pdf"));

    service.delete("en");

    assertThat(Files.exists(uploadDir.resolve("CV-PHANG-WILLY-EN.pdf"))).isFalse();
    assertThat(service.list().get(1).stored()).isFalse();
  }

  @Test
  void loadReturnsTheStoredPdf() {
    service.store("fr", pdf("resume.pdf"));

    assertThat(service.load("CV-PHANG-WILLY.pdf").exists()).isTrue();
  }

  @Test
  void storeRejectsNonPdfContent() {
    MockMultipartFile file = new MockMultipartFile(
      "file",
      "notes.txt",
      "text/plain",
      "hello".getBytes(StandardCharsets.US_ASCII)
    );

    assertThatThrownBy(() -> service.store("fr", file))
      .isInstanceOf(ApiException.class)
      .satisfies(error -> assertInvalidCv((ApiException) error, "Only PDF files are allowed"));
  }

  @Test
  void storeRejectsContentThatIsNotAPdf() {
    MockMultipartFile file = new MockMultipartFile(
      "file",
      "resume.pdf",
      "application/pdf",
      "not-a-pdf".getBytes(StandardCharsets.US_ASCII)
    );

    assertThatThrownBy(() -> service.store("fr", file))
      .isInstanceOf(ApiException.class)
      .satisfies(error -> assertInvalidCv((ApiException) error, "CV content is not a PDF"));
  }

  @Test
  void storeRejectsUnknownLocale() {
    assertThatThrownBy(() -> service.store("de", pdf("resume.pdf")))
      .isInstanceOf(ApiException.class)
      .satisfies(error -> {
        ApiException apiException = (ApiException) error;
        assertThat(apiException.status()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(apiException.code()).isEqualTo("INVALID_CV_LOCALE");
      });
  }

  @Test
  void loadRejectsUnknownFilename() {
    assertThatThrownBy(() -> service.load("secret.pdf"))
      .isInstanceOf(ApiException.class)
      .satisfies(error -> {
        ApiException apiException = (ApiException) error;
        assertThat(apiException.status()).isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(apiException.code()).isEqualTo("CV_NOT_FOUND");
      });
  }

  private MockMultipartFile pdf(String filename) {
    return new MockMultipartFile("file", filename, "application/pdf", PDF);
  }

  private static void assertInvalidCv(ApiException error, String message) {
    assertThat(error.status()).isEqualTo(HttpStatus.BAD_REQUEST);
    assertThat(error.code()).isEqualTo("INVALID_CV");
    assertThat(error.getMessage()).isEqualTo(message);
  }

  private static CvProperties properties(Path directory, long maxBytes) {
    CvProperties properties = new CvProperties();
    properties.setUploadDir(directory.toString());
    properties.setMaxBytes(maxBytes);
    return properties;
  }
}
