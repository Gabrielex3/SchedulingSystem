package cl.barberia.system.dto.response;

import java.time.LocalDate;

public record BlogPostView(
  Long id,
  String title,
  String category,
  LocalDate date,
  int read,
  String excerpt
) {}
