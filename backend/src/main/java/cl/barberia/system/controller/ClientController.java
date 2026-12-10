package cl.barberia.system.controller;

import cl.barberia.system.dto.request.*;
import cl.barberia.system.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@Tag(name = "Client")
@RequestMapping("/api/client")
public class ClientController {

  private final Agenda agenda;

  @PostMapping("/reservations")
  @Operation(summary = "POST /api/client/reservations")
  public ResponseEntity<?> postReservations(
    @AuthenticationPrincipal Long id,
    @Valid @RequestBody Booking body
  ) {
    return ResponseEntity.ok(agenda.book(id, body));
  }

  @PostMapping("/guest/reservations")
  public ResponseEntity<?> postGuestReservation(@Valid @RequestBody Booking body) {
    return ResponseEntity.ok(agenda.bookGuest(body));
  }

  @GetMapping("/guest/reservations")
  public ResponseEntity<?> manageGuestReservation(@RequestParam String email, @RequestParam String code) {
    return ResponseEntity.ok(agenda.manage(email, code));
  }

  @DeleteMapping("/guest/reservations")
  public ResponseEntity<?> cancelGuestReservation(@RequestParam String email, @RequestParam String code) {
    agenda.cancelGuest(email, code);
    return ResponseEntity.noContent().build();
  }

  @PatchMapping("/guest/reservations")
  public ResponseEntity<?> rescheduleGuestReservation(
    @RequestParam String email, @RequestParam String code, @RequestBody java.util.Map<String, String> body
  ) {
    return ResponseEntity.ok(agenda.rescheduleGuest(email, code, java.time.LocalDateTime.parse(body.get("start"))));
  }

  @GetMapping("/reservations")
  @Operation(summary = "GET /api/client/reservations")
  public ResponseEntity<?> getReservations(@AuthenticationPrincipal Long id) {
    return ResponseEntity.ok(agenda.mine(id));
  }

  @PostMapping("/reservations/{reservation}/cancel")
  @Operation(summary = "POST /api/client/reservations/{reservation}/cancel")
  public ResponseEntity<?> postReservationsReservationCancel(
    @AuthenticationPrincipal Long id,
    @PathVariable long reservation
  ) {
    agenda.cancel(reservation, id);
    return ResponseEntity.noContent().build();
  }
}
