package cl.barberia.system.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RecoveryVerification(
  @NotBlank @Pattern(regexp = "\\d{6}") String code,
  @Size(min = 10, max = 72) String newPassword
) {}
