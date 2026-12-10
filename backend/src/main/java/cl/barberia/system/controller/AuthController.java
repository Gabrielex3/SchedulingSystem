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
  private final AccountRecovery recovery;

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

  @PostMapping("/account-recovery-requests")
  @Operation(summary = "POST /api/auth/account-recovery-requests")
  public ResponseEntity<?> postRecoveryRequest(
    @Valid @RequestBody RecoverySubmission body
  ) {
    return ResponseEntity.accepted().body(recovery.submit(body));
  }

  @PostMapping("/account-recovery-requests/{request}/verify")
  @Operation(summary = "POST /api/auth/account-recovery-requests/{request}/verify")
  public ResponseEntity<?> postVerifyRecoveryCode(
    @PathVariable long request,
    @Valid @RequestBody RecoveryVerification body
  ) {
    return ResponseEntity.ok(recovery.verify(request, body));
  }
}
