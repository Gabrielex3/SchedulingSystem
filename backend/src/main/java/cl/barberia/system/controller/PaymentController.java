package cl.barberia.system.controller;

import cl.barberia.system.dto.request.*;
import cl.barberia.system.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@Tag(name = "Payment")
@RequestMapping("/api/payments")
public class PaymentController {

  private final Checkout checkout;

  @PostMapping("/webhook")
  @Operation(summary = "POST /api/payments/webhook")
  public ResponseEntity<?> postWebhook(
    @RequestParam("data.id") Long payment,
    @RequestHeader("x-request-id") String request,
    @RequestHeader("x-signature") String signature
  ) {
    checkout.receive(payment, request, signature);
    return ResponseEntity.noContent().build();
  }
}
