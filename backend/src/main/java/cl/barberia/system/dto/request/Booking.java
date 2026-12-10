package cl.barberia.system.dto.request;

import jakarta.validation.constraints.*;
import java.time.*;

public record Booking(
  @NotNull @Positive Long barberId,
  @NotNull @Positive Long serviceId,
  @NotNull LocalDateTime start,
  @Email @Size(max = 254) String email,
  @Size(max = 100) String name
) {}
