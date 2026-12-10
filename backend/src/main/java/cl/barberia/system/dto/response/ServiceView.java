package cl.barberia.system.dto.response;

import java.math.*;
import java.time.*;

public record ServiceView(
  Long id,
  String name,
  int minutes,
  BigDecimal price
) {}
