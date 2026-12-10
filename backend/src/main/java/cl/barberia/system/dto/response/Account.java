package cl.barberia.system.dto.response;

import java.math.*;
import java.time.*;

public record Account(
  Long id,
  String name,
  String email,
  String phone,
  String role,
  boolean active
) {}
