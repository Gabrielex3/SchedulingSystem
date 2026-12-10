package cl.barberia.system.dto.response;

import java.math.*;
import java.time.*;
import java.util.Map;

public record Metrics(
  BigDecimal income,
  Map<String, Long> states,
  Map<String, Long> barbers
) {}
