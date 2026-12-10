package cl.barberia.system.controller;

import cl.barberia.system.dto.request.*;
import cl.barberia.system.dto.response.PublicBarber;
import cl.barberia.system.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@Tag(name = "Public")
@RequestMapping("/api/public")
public class PublicController {

  private final Accounts accounts;
  private final Agenda agenda;

  @GetMapping("/services")
  @Operation(summary = "GET /api/public/services")
  public ResponseEntity<?> getServices() {
    return ResponseEntity.ok(accounts.menu());
  }

  @GetMapping("/barbers")
  @Operation(summary = "GET /api/public/barbers")
  public ResponseEntity<?> getBarbers() {
    return ResponseEntity.ok(
      accounts
        .team(false)
        .stream()
        .map(b ->
          new PublicBarber(
            b.id(),
            b.user().name(),
            b.specialty(),
            b.bio(),
            b.photo()
          )
        )
        .toList()
    );
  }

  @GetMapping("/slots")
  @Operation(summary = "GET /api/public/slots")
  public ResponseEntity<?> getSlots(
    @RequestParam long barber,
    @RequestParam long service,
    @RequestParam LocalDate date
  ) {
    return ResponseEntity.ok(agenda.slots(barber, service, date));
  }
}
