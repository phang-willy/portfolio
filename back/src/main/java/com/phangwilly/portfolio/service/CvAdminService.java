package com.phangwilly.portfolio.service;

import com.phangwilly.portfolio.dto.CvAdminItem;
import com.phangwilly.portfolio.security.CurrentUserService;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class CvAdminService {

  private final CurrentUserService currentUserService;
  private final CvStorageService cvStorageService;

  public CvAdminService(CurrentUserService currentUserService, CvStorageService cvStorageService) {
    this.currentUserService = currentUserService;
    this.cvStorageService = cvStorageService;
  }

  public List<CvAdminItem> list() {
    currentUserService.requireAdmin();
    return cvStorageService.list();
  }

  public CvAdminItem upload(String locale, MultipartFile file) {
    currentUserService.requireAdmin();
    return cvStorageService.store(locale, file);
  }

  public void delete(String locale) {
    currentUserService.requireAdmin();
    cvStorageService.delete(locale);
  }
}
