package cl.barberia.system.dto.response;

public record RecoveryVerificationResult(
  boolean verified,
  String message,
  String recoveredEmail
) {}
