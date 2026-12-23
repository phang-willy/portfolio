package com.phangwilly.portfolio.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.phangwilly.portfolio.dto.CvAdminItem;
import com.phangwilly.portfolio.exception.ApiException;
import com.phangwilly.portfolio.security.CurrentUserService;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;

@ExtendWith(MockitoExtension.class)
class CvAdminServiceTest {

  @Mock
  private CurrentUserService currentUserService;

  @Mock
  private CvStorageService cvStorageService;

  private CvAdminService service;

  @BeforeEach
  void setUp() {
    service = new CvAdminService(currentUserService, cvStorageService);
  }

  @Test
  void uploadRequiresAdminRole() {
    MockMultipartFile file = new MockMultipartFile("file", "resume.pdf", "application/pdf", new byte[] {1});
    org.mockito.Mockito.doThrow(
      new ApiException(HttpStatus.FORBIDDEN, "ACCESS_DENIED", "Access denied")
    ).when(currentUserService).requireAdmin();

    assertThatThrownBy(() -> service.upload("fr", file))
      .isInstanceOf(ApiException.class)
      .satisfies(error -> assertThat(((ApiException) error).status()).isEqualTo(HttpStatus.FORBIDDEN));
  }

  @Test
  void uploadDelegatesStorageAfterAdminCheck() {
    MockMultipartFile file = new MockMultipartFile("file", "resume.pdf", "application/pdf", new byte[] {1});
    CvAdminItem stored = new CvAdminItem("fr", "CV-PHANG-WILLY.pdf", true, 1L, null);
    when(cvStorageService.store("fr", file)).thenReturn(stored);

    assertThat(service.upload("fr", file)).isEqualTo(stored);
    verify(currentUserService).requireAdmin();
  }

  @Test
  void listDelegatesAfterAdminCheck() {
    List<CvAdminItem> items = List.of(
      new CvAdminItem("fr", "CV-PHANG-WILLY.pdf", false, null, null)
    );
    when(cvStorageService.list()).thenReturn(items);

    assertThat(service.list()).isEqualTo(items);
    verify(currentUserService).requireAdmin();
  }
}
