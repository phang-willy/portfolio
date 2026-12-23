package com.phangwilly.portfolio.controller;

import com.phangwilly.portfolio.service.CvStorageService;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/cv")
public class CvController {

  private final CvStorageService cvStorageService;

  public CvController(CvStorageService cvStorageService) {
    this.cvStorageService = cvStorageService;
  }

  @GetMapping("/{filename}")
  public ResponseEntity<Resource> getCv(@PathVariable String filename) {
    Resource resource = cvStorageService.load(filename);
    return ResponseEntity.ok()
      .contentType(MediaType.APPLICATION_PDF)
      .header("X-Content-Type-Options", "nosniff")
      .header(
        HttpHeaders.CONTENT_DISPOSITION,
        ContentDisposition.inline().filename(filename).build().toString()
      )
      .header(HttpHeaders.CACHE_CONTROL, "no-store")
      .body(resource);
  }
}
