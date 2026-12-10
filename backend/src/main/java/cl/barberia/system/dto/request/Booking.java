package cl.barberia.system.dto.request;

import jakarta.validation.constraints.*;
import java.time.*;

public record Booking(
  @NotNull @Positive Long barberId,
  @NotNull @Positive Long serviceId,
  @NotNull LocalDateTime start
) {}
