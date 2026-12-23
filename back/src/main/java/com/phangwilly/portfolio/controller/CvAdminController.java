package com.phangwilly.portfolio.controller;

import com.phangwilly.portfolio.dto.ApiResponse;
import com.phangwilly.portfolio.dto.ApiResponses;
import com.phangwilly.portfolio.dto.CvAdminItem;
import com.phangwilly.portfolio.service.CvAdminService;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin/cv")
public class CvAdminController {

  private final CvAdminService cvAdminService;

  public CvAdminController(CvAdminService cvAdminService) {
    this.cvAdminService = cvAdminService;
  }

  @GetMapping
  public ResponseEntity<ApiResponse<List<CvAdminItem>>> list() {
    return ApiResponses.ok(cvAdminService.list());
  }

  @PostMapping(value = "/{locale}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  public ResponseEntity<ApiResponse<CvAdminItem>> upload(
    @PathVariable String locale,
    @RequestParam("file") MultipartFile file
  ) {
    return ApiResponses.ok(cvAdminService.upload(locale, file));
  }

  @DeleteMapping("/{locale}")
  public ResponseEntity<ApiResponse<Void>> delete(@PathVariable String locale) {
    cvAdminService.delete(locale);
    return ApiResponses.okMessage("CV deleted");
  }
}
