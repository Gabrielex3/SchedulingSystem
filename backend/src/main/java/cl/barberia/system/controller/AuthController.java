package cl.barberia.system.controller;

import cl.barberia.system.dto.request.*;
import cl.barberia.system.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@Tag(name = "Auth")
@RequestMapping("/api/auth")
public class AuthController {

  private final Accounts accounts;

  @PostMapping("/register")
  @Operation(summary = "POST /api/auth/register")
  public ResponseEntity<?> postRegister(@Valid @RequestBody Register body) {
    return ResponseEntity.ok(accounts.register(body, "CLIENT"));
  }

  @PostMapping("/login")
  @Operation(summary = "POST /api/auth/login")
  public ResponseEntity<?> postLogin(@Valid @RequestBody Login body) {
    return ResponseEntity.ok(accounts.login(body));
  }
}
