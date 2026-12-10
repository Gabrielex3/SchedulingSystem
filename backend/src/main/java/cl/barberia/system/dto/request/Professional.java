package cl.barberia.system.dto.request;

import jakarta.validation.constraints.*;
import java.time.*;

public record Professional(
  @NotBlank @Size(max = 120) String specialty,
  @Size(max = 800) String bio,
  @Size(max = 500) @Pattern(regexp = "https://.*|") String photo
) {}
