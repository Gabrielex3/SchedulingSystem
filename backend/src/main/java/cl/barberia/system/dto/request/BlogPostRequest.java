package cl.barberia.system.dto.request;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record BlogPostRequest(
  @NotBlank @Size(max = 120) String title,
  @NotBlank @Size(max = 40) String category,
  @NotNull LocalDate date,
  @Positive @Max(60) int read,
  @NotBlank @Size(max = 500) String excerpt
) {}
