package com.phangwilly.portfolio.service;

import com.phangwilly.portfolio.config.CvProperties;
import com.phangwilly.portfolio.dto.CvAdminItem;
import com.phangwilly.portfolio.exception.ApiException;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class CvStorageService {

  private static final String INVALID_CV_CODE = "INVALID_CV";
  private static final byte[] PDF_SIGNATURE = "%PDF".getBytes(StandardCharsets.US_ASCII);

  private final CvProperties cvProperties;

  public CvStorageService(CvProperties cvProperties) {
    this.cvProperties = cvProperties;
  }

  public List<CvAdminItem> list() {
    return List.of(status(CvLocale.FR), status(CvLocale.EN));
  }

  public CvAdminItem store(String locale, MultipartFile file) {
    CvLocale cvLocale = CvLocale.fromCode(locale);
    if (file == null || file.isEmpty()) {
      throw badRequest("CV file is required");
    }

    if (file.getSize() > cvProperties.getMaxBytes()) {
      throw badRequest("CV file is too large");
    }

    String contentType = file.getContentType();
    if (contentType != null && !isPdfContentType(contentType)) {
      throw badRequest("Only PDF files are allowed");
    }

    byte[] content = readContent(file);
    if (!startsWith(content, PDF_SIGNATURE)) {
      throw badRequest("CV content is not a PDF");
    }

    Path uploadDir = uploadDir();
    Path destination = destination(uploadDir, cvLocale.filename());
    Path temporary = uploadDir.resolve(cvLocale.filename() + ".tmp").normalize();
    if (!temporary.startsWith(uploadDir)) {
      throw badRequest("Invalid CV filename");
    }

    try {
      Files.createDirectories(uploadDir);
      Files.write(temporary, content);
      moveIntoPlace(temporary, destination);
    } catch (IOException exception) {
      deleteQuietly(temporary);
      throw uploadFailed();
    }

    return status(cvLocale);
  }

  public void delete(String locale) {
    CvLocale cvLocale = CvLocale.fromCode(locale);
    Path file = destination(uploadDir(), cvLocale.filename());
    try {
      if (!Files.deleteIfExists(file)) {
        throw notFound();
      }
    } catch (IOException exception) {
      throw new ApiException(
        HttpStatus.INTERNAL_SERVER_ERROR,
        "CV_DELETE_FAILED",
        "Unable to delete CV"
      );
    }
  }

  public Resource load(String filename) {
    CvLocale cvLocale = CvLocale.fromFilename(filename);
    Path file = destination(uploadDir(), cvLocale.filename());
    if (!Files.isRegularFile(file)) {
      throw notFound();
    }

    return new FileSystemResource(file);
  }

  private CvAdminItem status(CvLocale locale) {
    Path file = destination(uploadDir(), locale.filename());
    if (!Files.isRegularFile(file)) {
      return new CvAdminItem(locale.code(), locale.filename(), false, null, null);
    }

    try {
      return new CvAdminItem(
        locale.code(),
        locale.filename(),
        true,
        Files.size(file),
        Files.getLastModifiedTime(file).toInstant()
      );
    } catch (IOException exception) {
      return new CvAdminItem(locale.code(), locale.filename(), true, null, Instant.now());
    }
  }

  private Path uploadDir() {
    return Path.of(cvProperties.getUploadDir()).toAbsolutePath().normalize();
  }

  private static Path destination(Path uploadDir, String filename) {
    Path destination = uploadDir.resolve(filename).normalize();
    if (!destination.startsWith(uploadDir)) {
      throw badRequest("Invalid CV filename");
    }
    return destination;
  }

  private static boolean isPdfContentType(String contentType) {
    String normalized = contentType.toLowerCase(Locale.ROOT);
    int separator = normalized.indexOf(';');
    if (separator >= 0) {
      normalized = normalized.substring(0, separator).trim();
    }
    return "application/pdf".equals(normalized) || "application/x-pdf".equals(normalized);
  }

  private static byte[] readContent(MultipartFile file) {
    try {
      return file.getBytes();
    } catch (IOException exception) {
      throw uploadFailed();
    }
  }

  private static void moveIntoPlace(Path temporary, Path destination) throws IOException {
    try {
      Files.move(
        temporary,
        destination,
        StandardCopyOption.REPLACE_EXISTING,
        StandardCopyOption.ATOMIC_MOVE
      );
    } catch (AtomicMoveNotSupportedException exception) {
      Files.move(temporary, destination, StandardCopyOption.REPLACE_EXISTING);
    }
  }

  private static void deleteQuietly(Path path) {
    try {
      Files.deleteIfExists(path);
    } catch (IOException ignored) {
      // The upload already failed; leftover temp files are cleaned on the next write.
    }
  }

  private static boolean startsWith(byte[] content, byte[] signature) {
    if (content.length < signature.length) {
      return false;
    }

    for (int index = 0; index < signature.length; index++) {
      if (content[index] != signature[index]) {
        return false;
      }
    }

    return true;
  }

  private static ApiException uploadFailed() {
    return new ApiException(
      HttpStatus.INTERNAL_SERVER_ERROR,
      "CV_UPLOAD_FAILED",
      "Unable to store CV"
    );
  }

  private static ApiException notFound() {
    return new ApiException(HttpStatus.NOT_FOUND, "CV_NOT_FOUND", "CV not found");
  }

  private static ApiException badRequest(String message) {
    return new ApiException(HttpStatus.BAD_REQUEST, INVALID_CV_CODE, message);
  }
}
