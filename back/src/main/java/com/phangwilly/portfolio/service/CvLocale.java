package com.phangwilly.portfolio.service;

import com.phangwilly.portfolio.exception.ApiException;
import java.util.Locale;
import org.springframework.http.HttpStatus;

public enum CvLocale {
  FR("fr", "CV-PHANG-WILLY.pdf"),
  EN("en", "CV-PHANG-WILLY-EN.pdf");

  private final String code;
  private final String filename;

  CvLocale(String code, String filename) {
    this.code = code;
    this.filename = filename;
  }

  public String code() {
    return code;
  }

  public String filename() {
    return filename;
  }

  public static CvLocale fromCode(String locale) {
    if (locale == null) {
      throw unknownLocale();
    }

    String normalized = locale.trim().toLowerCase(Locale.ROOT);
    for (CvLocale value : values()) {
      if (value.code.equals(normalized)) {
        return value;
      }
    }

    throw unknownLocale();
  }

  public static CvLocale fromFilename(String filename) {
    if (filename == null) {
      throw notFound();
    }

    for (CvLocale value : values()) {
      if (value.filename.equals(filename)) {
        return value;
      }
    }

    throw notFound();
  }

  private static ApiException unknownLocale() {
    return new ApiException(HttpStatus.BAD_REQUEST, "INVALID_CV_LOCALE", "CV locale must be fr or en");
  }

  private static ApiException notFound() {
    return new ApiException(HttpStatus.NOT_FOUND, "CV_NOT_FOUND", "CV not found");
  }
}
