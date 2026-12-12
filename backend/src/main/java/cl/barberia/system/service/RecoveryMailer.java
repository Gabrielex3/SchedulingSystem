package cl.barberia.system.service;

import jakarta.mail.MessagingException;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Base64;
import java.util.Map;
import java.util.Properties;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

@Service
public class RecoveryMailer {

  private final RestClient http = httpClient();

  @Value("${app.mail.from:}")
  private String sender;

  @Value("${app.mail.gmail-client-id:}")
  private String gmailClientId;

  @Value("${app.mail.gmail-client-secret:}")
  private String gmailClientSecret;

  @Value("${app.mail.gmail-refresh-token:}")
  private String gmailRefreshToken;

  private static RestClient httpClient() {
    var timeout = Duration.ofSeconds(5);
    var http = HttpClient.newBuilder().connectTimeout(timeout).build();
    var factory = new JdkClientHttpRequestFactory(http);
    factory.setReadTimeout(timeout);
    return RestClient.builder()
      .requestFactory(factory)
      .build();
  }

  private boolean isConfigured() {
    return !sender.isBlank() && !gmailClientId.isBlank()
      && !gmailClientSecret.isBlank() && !gmailRefreshToken.isBlank();
  }

  private void sendGmail(MimeMessage message) throws IOException, MessagingException {
    var form = new LinkedMultiValueMap<String, String>();
    form.add("client_id", gmailClientId);
    form.add("client_secret", gmailClientSecret);
    form.add("refresh_token", gmailRefreshToken);
    form.add("grant_type", "refresh_token");
    var response = http.post()
      .uri("https://oauth2.googleapis.com/token")
      .contentType(MediaType.APPLICATION_FORM_URLENCODED)
      .body(form)
      .retrieve()
      .body(Map.class);
    if (response == null || !(response.get("access_token") instanceof String token) || token.isBlank()) {
      throw new RestClientException("Google no devolvió un token de acceso para el correo.");
    }

    var encoded = new ByteArrayOutputStream();
    message.writeTo(encoded);
    http.post()
      .uri("https://gmail.googleapis.com/gmail/v1/users/me/messages/send")
      .headers(headers -> headers.setBearerAuth(token))
      .contentType(MediaType.APPLICATION_JSON)
      .body(Map.of("raw", Base64.getUrlEncoder().withoutPadding().encodeToString(encoded.toByteArray())))
      .retrieve()
      .toBodilessEntity();
  }

  private void send(String recipient, String subject, String body, boolean html) {
    if (!isConfigured()) {
      throw new ResponseStatusException(
        HttpStatus.SERVICE_UNAVAILABLE,
        "El servicio de correo no está configurado."
      );
    }

    try {
      var message = new MimeMessage(Session.getInstance(new Properties()));
      var helper = new MimeMessageHelper(message, false, "UTF-8");
      helper.setFrom(sender);
      helper.setTo(recipient);
      helper.setSubject(subject);
      helper.setText(body, html);
      sendGmail(message);
    } catch (MessagingException | IOException | RestClientException error) {
      throw new ResponseStatusException(
        HttpStatus.SERVICE_UNAVAILABLE,
        "No se pudo enviar el correo.",
        error
      );
    }
  }

  public void sendVerificationCode(String recipient, String code) {
    send(
      recipient,
      "Código de verificación para recuperar tu cuenta",
      """
      Tu código de verificación es: %s
      Vence en dos minutos y solo se puede usar una vez. Si no solicitaste este código, ignora este correo.
      """.formatted(code),
      false
    );
  }

  public void sendReservationReceipt(String recipient, String name, String code, String details) {
    if (!isDeliverable(recipient) || !isConfigured()) return;
    try {
      send(recipient, "Comprobante de reserva " + code, reservationHtml(name, code, details, "¡Tu reserva está confirmada!", "Tu pago fue confirmado y tu sillón ya está reservado."), true);
    } catch (ResponseStatusException ignored) {
      // El comprobante no debe deshacer una reserva válida si el servicio de correo está temporalmente caído.
    }
  }

  public void sendReservationUpdate(String recipient, String name, String code, String details) {
    if (!isDeliverable(recipient) || !isConfigured()) return;
    try { send(recipient, "Actualización de reserva " + code, reservationHtml(name, code, details, "Actualización de tu reserva", "Estos son los nuevos datos de tu reserva."), true); }
    catch (ResponseStatusException ignored) { }
  }

  public void sendReservationCancellation(String recipient, String name, String code, String details) {
    if (!isDeliverable(recipient) || !isConfigured()) return;
    try { send(recipient, "Cancelación de reserva " + code, reservationHtml(name, code, details, "Reserva cancelada", "Tu reserva fue cancelada correctamente."), true); }
    catch (ResponseStatusException ignored) { }
  }

  private boolean isDeliverable(String recipient) {
    return recipient != null && recipient.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$") && !recipient.endsWith(".invalid");
  }

  private String reservationHtml(String name, String code, String details, String title, String intro) {
    String[] parts = details.split("\\n");
    StringBuilder rows = new StringBuilder();
    for (String part : parts) {
      String[] pair = part.split(": ", 2);
      if (pair.length == 2) rows.append("<tr><td style='padding:10px 0;color:#8e8e93;border-bottom:1px solid #2c2c2e'>")
        .append(pair[0]).append("</td><td style='padding:10px 0;color:#fff;text-align:right;border-bottom:1px solid #2c2c2e'>")
        .append(pair[1]).append("</td></tr>");
    }
    return "<div style='background:#121212;padding:30px;font-family:Arial;color:#e5e5e5'><div style='max-width:560px;margin:auto;background:#1c1c1e;border:1px solid #2c2c2e;border-radius:12px;overflow:hidden'><div style='padding:26px;text-align:center;background:#141416;border-bottom:2px solid #d4af37'><div style='color:#d4af37;letter-spacing:3px;font-size:12px'>BARBERÍA</div><h1 style='color:#fff;font-size:23px'>" + title + "</h1></div><div style='padding:26px'><p style='color:#fff'>Hola <b>" + name + "</b>,</p><p style='color:#b0b0b5;line-height:1.6'>" + intro + "</p><div style='padding:16px;text-align:center;background:#262629;border:1px dashed #d4af37;border-radius:8px'><small style='color:#a0a0a5'>ID DE SEGUIMIENTO</small><div style='font-size:22px;color:#d4af37;font-weight:bold;margin-top:5px'>" + code + "</div></div><table style='width:100%;margin-top:20px;border-collapse:collapse'>" + rows + "</table><p style='color:#8e8e93;font-size:12px;margin-top:20px'>Usa tu correo e ID de seguimiento para gestionar tu reserva en la sección “Gestionar hora”.</p></div><div style='padding:18px;text-align:center;background:#141416;color:#636366;font-size:11px'>Te recomendamos llegar 5 minutos antes de tu hora.</div></div></div>";
  }
}
