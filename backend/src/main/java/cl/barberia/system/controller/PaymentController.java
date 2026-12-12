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

  @PostMapping("/confirm")
  public java.util.Map<String, Boolean> confirmPayment(
    @RequestParam long paymentId,
    @RequestParam long reservationId
  ) {
    return java.util.Map.of("confirmed", checkout.confirmPayment(paymentId, reservationId));
  }

  @PostMapping("/webhook")
  @Operation(summary = "POST /api/payments/webhook")
  public ResponseEntity<?> postWebhook(
    @RequestParam(value = "data.id", required = false) Long payment,
    @RequestHeader(value = "x-request-id", required = false) String request,
    @RequestHeader(value = "x-signature", required = false) String signature,
    @RequestBody(required = false) java.util.Map<String, Object> body
  ) {
    if (payment == null || request == null || signature == null) {
      return ResponseEntity.noContent().build();
    }
    if (body != null && !"payment".equals(body.get("type"))) {
      return ResponseEntity.noContent().build();
    }
    checkout.receive(payment, request, signature);
    return ResponseEntity.noContent().build();
  }
}
