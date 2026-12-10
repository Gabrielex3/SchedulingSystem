package cl.barberia.system.controller;

import cl.barberia.system.dto.request.*;
import cl.barberia.system.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@Tag(name = "Admin")
@RequestMapping("/api/admin")
public class AdminController {

  private final Accounts accounts;
  private final Agenda agenda;

  @GetMapping("/clients")
  @Operation(summary = "GET /api/admin/clients")
  public ResponseEntity<?> getClients() {
    return ResponseEntity.ok(accounts.clients());
  }

  @GetMapping("/barbers")
  @Operation(summary = "GET /api/admin/barbers")
  public ResponseEntity<?> getBarbers() {
    return ResponseEntity.ok(accounts.team(true));
  }

  @PostMapping("/barbers")
  @Operation(summary = "POST /api/admin/barbers")
  public ResponseEntity<?> postBarbers(@Valid @RequestBody Register body) {
    return ResponseEntity.ok(accounts.register(body, "BARBER"));
  }

  @PutMapping("/barbers/{user}/profile")
  @Operation(summary = "PUT /api/admin/barbers/{user}/profile")
  public ResponseEntity<?> putBarbersUserProfile(
    @PathVariable long user,
    @Valid @RequestBody Professional body
  ) {
    return ResponseEntity.ok(accounts.professional(user, body));
  }

  @PutMapping("/users/{user}/active")
  @Operation(summary = "PUT /api/admin/users/{user}/active")
  public ResponseEntity<?> putUsersUserActive(
    @PathVariable long user,
    @Valid @RequestBody Active body
  ) {
    return ResponseEntity.ok(accounts.active(user, body));
  }

  @GetMapping("/reservations")
  @Operation(summary = "GET /api/admin/reservations")
  public ResponseEntity<?> getReservations(
    @RequestParam(required = false) LocalDate date,
    @RequestParam(required = false) Long barber,
    @RequestParam(required = false) String status
  ) {
    return ResponseEntity.ok(agenda.all(date, barber, status));
  }

  @GetMapping("/metrics")
  @Operation(summary = "GET /api/admin/metrics")
  public ResponseEntity<?> getMetrics() {
    return ResponseEntity.ok(agenda.metrics());
  }
}
