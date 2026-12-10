package cl.barberia.system.dto.response;

public record PublicBarber(
  Long id,
  String name,
  String specialty,
  String bio,
  String photo
) {}
