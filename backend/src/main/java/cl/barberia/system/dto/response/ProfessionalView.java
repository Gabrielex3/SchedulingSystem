package cl.barberia.system.dto.response;

import java.math.*;
import java.time.*;

public record ProfessionalView(
  Long id,
  Account user,
  String specialty,
  String bio,
  String photo
) {}
