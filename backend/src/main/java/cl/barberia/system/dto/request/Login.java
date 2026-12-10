package cl.barberia.system.dto.request;

import jakarta.validation.constraints.*;
import java.time.*;

public record Login(
  @NotBlank @Email String email,
  @NotBlank @Size(max = 72) String password
) {}
