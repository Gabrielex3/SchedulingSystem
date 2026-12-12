package cl.barberia.system.service;

import cl.barberia.system.model.Payment;
import cl.barberia.system.repository.PaymentRepository;
import com.mercadopago.client.payment.PaymentClient;
import com.mercadopago.client.preference.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import java.net.URI;
import java.net.http.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class Checkout {

  private final PaymentRepository payments;
  private final RecoveryMailer mailer;

  @Value("${app.webhook}")
  private String webhook;

  @Value("${app.frontend}")
  private String frontend;

  @Value("${app.mp-return-url:}")
  private String returnUrl;

  @Value("${app.mp-secret}")
  private String secret;

  @Value("${app.mp-token}")
  private String accessToken;

  public void refund(Long providerId, java.math.BigDecimal amount) {
    if (providerId == null) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "El pago todavía no tiene un ID aprobado en Mercado Pago");
    }
    try {
      boolean full = amount == null;
      var request = HttpRequest.newBuilder(URI.create("https://api.mercadopago.com/v1/payments/" + providerId + "/refunds"))
        .timeout(java.time.Duration.ofSeconds(15))
        .header("Authorization", "Bearer " + accessToken)
        .header("Content-Type", "application/json")
        .header("X-Idempotency-Key", "refund-" + providerId + "-" + (full ? "full" : amount.toPlainString()))
        .POST(HttpRequest.BodyPublishers.ofString(full ? "{}" : "{\"amount\":" + amount.toPlainString() + "}"))
        .build();
      var response = HttpClient.newBuilder().connectTimeout(java.time.Duration.ofSeconds(10)).build()
        .send(request, HttpResponse.BodyHandlers.ofString());
      if (response.statusCode() / 100 != 2) {
        throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
          "Mercado Pago rechazó el reembolso (HTTP " + response.statusCode() + "): " + response.body());
      }
    } catch (ResponseStatusException e) {
      throw e;
    } catch (Exception e) {
      throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "No se pudo solicitar el reembolso", e);
    }
  }

  String preference(Payment p) {
    var a = p.getAppointment();
    var item = PreferenceItemRequest.builder()
      .title("Reserva " + a.getTrackingCode() + " · " + a.getService().getName())
      .currencyId("CLP")
      .quantity(1)
      .unitPrice(p.getAmount())
      .build();
    String back = returnUrl.isBlank() ? frontend.replaceAll("/+$", "") + "/mis-citas" : returnUrl;
    var preference = PreferenceRequest.builder()
      .externalReference(a.getId().toString())
      .notificationUrl(webhook)
      .backUrls(
        PreferenceBackUrlsRequest.builder()
          .success(back)
          .pending(back)
          .failure(back)
          .build()
      )
      .items(List.of(item));
    if ("https".equalsIgnoreCase(URI.create(back).getScheme())) {
      preference.autoReturn("approved");
    }
    try {
      return new PreferenceClient().create(preference.build()).getInitPoint();
    } catch (Exception e) {
      throw new ResponseStatusException(
        HttpStatus.BAD_GATEWAY,
        "Checkout temporalmente indisponible",
        e
      );
    }
  }

  @Transactional
  public void receive(Long id, String requestId, String signature) {
    Map<String, String> parts = new HashMap<>();
    for (String pair : signature.split(",")) {
      String[] kv = pair.trim().split("=", 2);
      if (kv.length == 2) parts.put(kv[0], kv[1]);
    }
    String manifest =
      "id:" + id + ";request-id:" + requestId + ";ts:" + parts.get("ts") + ";";
    try {
      var mac = Mac.getInstance("HmacSHA256");
      mac.init(
        new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256")
      );
      if (
        !parts.containsKey("ts") ||
        !MessageDigest.isEqual(
          mac.doFinal(manifest.getBytes(StandardCharsets.UTF_8)),
          HexFormat.of().parseHex(parts.getOrDefault("v1", ""))
        )
      ) throw new IllegalArgumentException();
    } catch (GeneralSecurityException | IllegalArgumentException e) {
      throw new ResponseStatusException(
        HttpStatus.UNAUTHORIZED,
        "Firma inválida"
      );
    }
    reconcilePayment(id, null);
  }

  @Transactional
  public boolean confirmPayment(long id, long reservationId) {
    if (id <= 0 || reservationId <= 0) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Datos de pago inválidos");
    }
    return reconcilePayment(id, reservationId);
  }

  private boolean reconcilePayment(long id, Long reservationId) {
    com.mercadopago.resources.payment.Payment remote;
    try {
      remote = new PaymentClient().get(id);
    } catch (Exception e) {
      throw new ResponseStatusException(
        HttpStatus.BAD_GATEWAY,
        "Error al consultar pago",
        e
      );
    }
    if (!"approved".equals(remote.getStatus())) return false;
    long appointmentId;
    try {
      appointmentId = Long.parseLong(remote.getExternalReference());
    } catch (NumberFormatException e) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "El pago no corresponde a una reserva");
    }
    if (reservationId != null && appointmentId != reservationId) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "El pago no corresponde a esta reserva");
    }
    Payment p = payments.findByAppointmentId(appointmentId).orElseThrow(() ->
      new ResponseStatusException(HttpStatus.NOT_FOUND, "Reserva del pago no encontrada")
    );
    if (
      !"CLP".equals(remote.getCurrencyId()) ||
      p.getAmount().compareTo(remote.getTransactionAmount()) != 0
    ) throw new ResponseStatusException(
      HttpStatus.CONFLICT,
      "Monto o moneda incorrectos"
    );
    if (
      p.getProviderId() != null && id != p.getProviderId().longValue()
    ) throw new ResponseStatusException(
      HttpStatus.CONFLICT,
      "Pago adicional requiere revisión"
    );
    if (!"PENDING".equals(p.getStatus())) {
      return "APPROVED".equals(p.getStatus()) && "CONFIRMED".equals(p.getAppointment().getStatus());
    }
    p.setProviderId(id);
    p.setStatus("APPROVED");
    if (
      "PENDING_PAYMENT".equals(p.getAppointment().getStatus())
    ) p.getAppointment().setStatus("CONFIRMED");
    if (!"CONFIRMED".equals(p.getAppointment().getStatus())) return false;
    var appointment = p.getAppointment();
    String email = appointment.getClient() != null
      ? appointment.getClient().getEmail()
      : appointment.getGuestEmail();
    String name = appointment.getClient() != null
      ? appointment.getClient().getName()
      : appointment.getGuestName();
    mailer.sendReservationReceipt(email, name, appointment.getTrackingCode(),
      "Servicio: " + appointment.getService().getName() + "\nBarbero: " + appointment.getBarber().getUser().getName()
        + "\nFecha y hora: " + appointment.getStartAt() + "\nMonto pagado: $" + p.getAmount().toPlainString()
        + " CLP\nID de pago Mercado Pago: " + id);
    return true;
  }
}
