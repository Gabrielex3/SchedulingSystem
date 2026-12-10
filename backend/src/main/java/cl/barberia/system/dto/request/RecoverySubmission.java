package cl.barberia.system.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RecoverySubmission(
  @NotBlank @Pattern(regexp = "password|email") String requestType,
  @Email @Size(max = 254) String accountEmail,
  @Size(max = 100) String fullName,
  @Size(max = 25) String phone
) {}
