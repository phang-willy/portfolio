package com.phangwilly.portfolio.dto;

import java.time.Instant;

public record CvAdminItem(
  String locale,
  String filename,
  boolean stored,
  Long size,
  Instant updatedAt
) {}
