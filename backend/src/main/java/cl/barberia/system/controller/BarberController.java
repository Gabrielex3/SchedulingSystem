package cl.barberia.system.controller;

import cl.barberia.system.dto.request.*;
import cl.barberia.system.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@Tag(name = "Barber")
@RequestMapping("/api/barber")
public class BarberController {

  private final Accounts accounts;
  private final Agenda agenda;

  @PutMapping("/profile")
  @Operation(summary = "PUT /api/barber/profile")
  public ResponseEntity<?> putProfile(
    @AuthenticationPrincipal Long id,
    @Valid @RequestBody Professional body
  ) {
    return ResponseEntity.ok(accounts.professional(id, body));
  }

  @GetMapping("/schedule")
  @Operation(summary = "GET /api/barber/schedule")
  public ResponseEntity<?> getSchedule(
    @AuthenticationPrincipal Long id,
    @RequestParam LocalDate date,
    @RequestParam(defaultValue = "1") int days
  ) {
    return ResponseEntity.ok(agenda.schedule(id, date, days));
  }

  @PatchMapping("/reservations/{reservation}")
  @Operation(summary = "PATCH /api/barber/reservations/{reservation}")
  public ResponseEntity<?> patchReservationStatus(
    @AuthenticationPrincipal Long id,
    @PathVariable long reservation,
    @Valid @RequestBody AppointmentStatus body
  ) {
    return ResponseEntity.ok(
      agenda.updateBarberStatus(reservation, id, body.status())
    );
  }

  @GetMapping("/profile")
  @Operation(summary = "Consultar perfil profesional propio")
  public ResponseEntity<?> profile(@AuthenticationPrincipal Long id) {
    return ResponseEntity.ok(accounts.professional(id));
  }
}
