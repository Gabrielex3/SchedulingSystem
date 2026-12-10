package cl.barberia.system.dto.request;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ServiceRequest(
  @NotBlank @Size(max = 100) String name,
  @NotBlank @Size(max = 500) String description,
  @Positive int minutes,
  @NotNull @DecimalMin(value = "1") BigDecimal price
) {}
