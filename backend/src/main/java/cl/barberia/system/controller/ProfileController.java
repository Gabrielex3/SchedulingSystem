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
@Tag(name = "Profile")
@RequestMapping("/api/me")
public class ProfileController {

  private final Accounts accounts;

  @GetMapping("")
  @Operation(summary = "GET /api/me/")
  public ResponseEntity<?> get(@AuthenticationPrincipal Long id) {
    return ResponseEntity.ok(accounts.me(id));
  }

  @PutMapping("")
  @Operation(summary = "PUT /api/me/")
  public ResponseEntity<?> put(
    @AuthenticationPrincipal Long id,
    @Valid @RequestBody Profile body
  ) {
    return ResponseEntity.ok(accounts.profile(id, body));
  }
}
