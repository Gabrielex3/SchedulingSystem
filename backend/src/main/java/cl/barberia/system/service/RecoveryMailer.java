package cl.barberia.system.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class RecoveryMailer {

  private final JavaMailSender mailSender;

  @Value("${spring.mail.host:}")
  private String host;

  @Value("${app.mail.from:}")
  private String sender;

  public void send(String recipient, String subject, String text) {
    if (host.isBlank() || sender.isBlank()) {
      throw new ResponseStatusException(
        HttpStatus.SERVICE_UNAVAILABLE,
        "El servicio de correo no está configurado. Configura MAIL_HOST y MAIL_FROM en backend/.env."
      );
    }

    SimpleMailMessage message = new SimpleMailMessage();
    message.setFrom(sender);
    message.setTo(recipient);
    message.setSubject(subject);
    message.setText(text);
    try {
      mailSender.send(message);
    } catch (MailException error) {
      throw new ResponseStatusException(
        HttpStatus.SERVICE_UNAVAILABLE,
        "No se pudo enviar el correo. Verifica la configuración SMTP.",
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
      """.formatted(code)
    );
  }
}
