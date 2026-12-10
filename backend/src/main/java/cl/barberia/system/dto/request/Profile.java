package cl.barberia.system.dto.request;

import jakarta.validation.constraints.*;
import java.time.*;

public record Profile(
  @NotBlank @Size(max = 100) String name,
  @NotBlank @Pattern(regexp = "[+0-9 ()-]{8,25}") String phone
) {}
