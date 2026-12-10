package cl.barberia.system.dto.request;

import jakarta.validation.constraints.*;
import java.time.*;

public record Register(
  @NotBlank @Size(max = 100) String name,
  @NotBlank @Email @Size(max = 254) String email,
  @NotBlank @Pattern(regexp = "[+0-9 ()-]{8,25}") String phone,
  @NotBlank @Size(min = 10, max = 72) String password
) {}
