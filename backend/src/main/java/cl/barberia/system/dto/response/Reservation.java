package cl.barberia.system.dto.response;

import java.math.*;
import java.time.*;

public record Reservation(
  Long id,
  String client,
  String barber,
  Long barberId,
  String service,
  Long serviceId,
  java.math.BigDecimal price,
  int duration,
  LocalDateTime start,
  LocalDateTime end,
  String status,
  String checkoutUrl,
  String trackingCode,
  String email
  , int rescheduleCount,
  boolean guestReservation
) {}
