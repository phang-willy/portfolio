package com.phangwilly.portfolio.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import com.phangwilly.portfolio.service.CvStorageService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;

@ExtendWith(MockitoExtension.class)
class CvControllerTest {

  @Mock
  private CvStorageService cvStorageService;

  private CvController controller;

  @BeforeEach
  void setUp() {
    controller = new CvController(cvStorageService);
  }

  @Test
  void getCvReturnsPdfWithCanonicalFilename() {
    Resource resource = new ByteArrayResource("%PDF-1.4".getBytes());
    when(cvStorageService.load("CV-PHANG-WILLY.pdf")).thenReturn(resource);

    var response = controller.getCv("CV-PHANG-WILLY.pdf");

    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
    assertThat(response.getHeaders().getContentType()).isEqualTo(MediaType.APPLICATION_PDF);
    assertThat(response.getHeaders().getFirst("X-Content-Type-Options")).isEqualTo("nosniff");
    assertThat(response.getHeaders().getFirst("Content-Disposition")).contains("CV-PHANG-WILLY.pdf");
    assertThat(response.getBody()).isSameAs(resource);
  }
}
