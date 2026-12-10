package cl.barberia.system.service;

import cl.barberia.system.dto.request.Booking;
import cl.barberia.system.dto.response.*;
import cl.barberia.system.model.*;
import cl.barberia.system.repository.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
@RequiredArgsConstructor
public class Agenda {

  private final AppointmentRepository appointments;
  private final PaymentRepository payments;
  private final BarberRepository barbers;
  private final BarberServiceItemRepository services;
  private final UserRepository users;
  private final Checkout checkout;

  private static LocalDateTime now() {
    return LocalDateTime.now(ZoneId.of("America/Santiago"));
  }

  public List<LocalDateTime> slots(long barber, long service, LocalDate date) {
    if (
      !barbers.findById(barber).orElseThrow().getUser().isActive()
    ) return List.of();
    int minutes = services.findById(service).orElseThrow().getMinutes();
    var open = date.atTime(9, 0);
    var close = date.atTime(19, 0);
    var busy =
      appointments.findByBarberIdAndStartAtLessThanAndEndAtGreaterThanAndStatusNot(
        barber,
        close,
        open,
        "CANCELLED"
      );
    return openSlots(open, close, minutes, busy);
  }

  private List<LocalDateTime> openSlots(
    LocalDateTime start,
    LocalDateTime close,
    int minutes,
    List<Appointment> busy
  ) {
    var result = new ArrayList<LocalDateTime>();
    for (
      var t = start;
      !t.plusMinutes(minutes).isAfter(close);
      t = t.plusMinutes(15)
    ) {
      var from = t;
      var until = t.plusMinutes(minutes);
      if (
        t.isAfter(now()) &&
        busy
          .stream()
          .noneMatch(
            a -> a.getStartAt().isBefore(until) && a.getEndAt().isAfter(from)
          )
      ) result.add(t);
    }
    return result;
  }

  @Transactional(isolation = Isolation.READ_COMMITTED)
  public Reservation book(long client, Booking r) {
    Barber b = barbers.lockById(r.barberId()).orElseThrow();
    if (
      !slots(b.getId(), r.serviceId(), r.start().toLocalDate()).contains(
        r.start()
      )
    ) throw new ResponseStatusException(
      HttpStatus.CONFLICT,
      "Bloque no disponible"
    );
    var s = services.findById(r.serviceId()).orElseThrow();
    Appointment a = new Appointment();
    a.setClient(users.findById(client).orElseThrow());
    a.setBarber(b);
    a.setService(s);
    a.setStartAt(r.start());
    a.setEndAt(r.start().plusMinutes(s.getMinutes()));
    a.setStatus("PENDING_PAYMENT");
    appointments.save(a);
    Payment p = new Payment();
    p.setAppointment(a);
    p.setAmount(s.getPrice());
    p.setStatus("PENDING");
    p.setCheckoutUrl(checkout.preference(p));
    payments.save(p);
    return view(a, p.getCheckoutUrl());
  }

  private Reservation view(Appointment a, String url) {
    return new Reservation(
      a.getId(),
      a.getClient().getName(),
      a.getBarber().getUser().getName(),
      a.getBarber().getId(),
      a.getService().getName(),
      a.getService().getPrice(),
      a.getService().getMinutes(),
      a.getStartAt(),
      a.getEndAt(),
      a.getStatus(),
      url
    );
  }

  public Reservation updateBarberStatus(long id, long userId, String status) {
    if (!List.of("COMPLETED", "NO_SHOW").contains(status)) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Estado inválido");
    }
    Appointment appointment = appointments.findById(id).orElseThrow(() ->
      new ResponseStatusException(HttpStatus.NOT_FOUND, "Reserva no encontrada")
    );
    if (!appointment.getBarber().getUser().getId().equals(userId)) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Reserva no encontrada");
    }
    if (!"CONFIRMED".equals(appointment.getStatus())) {
      throw new ResponseStatusException(
        HttpStatus.CONFLICT,
        "Solo se pueden cerrar reservas confirmadas"
      );
    }
    appointment.setStatus(status);
    return view(appointment, null);
  }

  public List<Reservation> mine(long id) {
    return appointments
      .findByClientIdOrderByStartAtDesc(id)
      .stream()
      .map(a ->
        view(
          a,
          "PENDING_PAYMENT".equals(a.getStatus())
            ? payments
                .findByAppointmentId(a.getId())
                .orElseThrow()
                .getCheckoutUrl()
            : null
        )
      )
      .toList();
  }

  public void cancel(long id, long client) {
    Payment p = payments.findByAppointmentId(id).orElseThrow();
    Appointment a = p.getAppointment();
    if (a.getClient().getId() != client) throw new NoSuchElementException();
    if (a.getStatus().equals("CANCELLED")) return;
    if (
      !a
        .getStartAt()
        .isAfter(now().plusHours(a.getStatus().equals("CONFIRMED") ? 24 : 0))
    ) throw new ResponseStatusException(
      HttpStatus.CONFLICT,
      "Fuera del plazo de cancelación"
    );
    a.setStatus("CANCELLED");
  }

  public List<Reservation> schedule(long user, LocalDate day, int days) {
    return appointments
      .findByBarberIdOrderByStartAt(
        barbers.findByUserId(user).orElseThrow().getId()
      )
      .stream()
      .filter(
        a ->
          !a.getStartAt().isBefore(day.atStartOfDay()) &&
          a
            .getStartAt()
            .isBefore(day.plusDays(days == 7 ? 7 : 1).atStartOfDay())
      )
      .map(a -> view(a, null))
      .toList();
  }

  public List<Reservation> all(LocalDate date, Long barber, String status) {
    return appointments
      .findAll()
      .stream()
      .filter(
        a ->
          (date == null || a.getStartAt().toLocalDate().equals(date)) &&
          (barber == null || barber.equals(a.getBarber().getId())) &&
          (status == null || status.equals(a.getStatus()))
      )
      .map(a -> view(a, null))
      .toList();
  }

  public Metrics metrics() {
    return new Metrics(
      payments.approvedIncome().orElse(BigDecimal.ZERO),
      totals(appointments.totalsByStatus()),
      totals(appointments.confirmedByBarber())
    );
  }

  private Map<String, Long> totals(List<AppointmentRepository.CountRow> rows) {
    return rows
      .stream()
      .collect(
        Collectors.toMap(
          AppointmentRepository.CountRow::getLabel,
          AppointmentRepository.CountRow::getTotal
        )
      );
  }
}
