package cl.barberia.system.service;

import cl.barberia.system.repository.UserRepository;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class InitialSamplePasswordSetup implements CommandLineRunner {

  private static final Map<String, String> SAMPLE_USERS = Map.of(
    "mateo@example.invalid", "BARBER",
    "camila.soto@barberia.example.invalid", "BARBER",
    "diego.araya@barberia.example.invalid", "BARBER",
    "fernanda.munoz@cliente.example.invalid", "CLIENT",
    "joaquin.silva@cliente.example.invalid", "CLIENT",
    "valentina.reyes@cliente.example.invalid", "CLIENT"
  );

  private final UserRepository users;
  private final PasswordEncoder passwords;

  @Value("${app.initial-sample-password:}")
  private String initialPassword;

  @Override
  public void run(String... args) {
    if (initialPassword == null || initialPassword.isEmpty()) return;
    if (initialPassword.length() > 72) {
      throw new IllegalStateException(
        "INITIAL_SAMPLE_PASSWORD no puede superar los 72 caracteres."
      );
    }

    SAMPLE_USERS.forEach((email, role) -> {
      var user = users.findByEmail(email).orElseThrow(() ->
        new IllegalStateException("No se encontró la cuenta de muestra: " + email)
      );
      if (!role.equals(user.getRole())) {
        throw new IllegalStateException("El rol de una cuenta de muestra no coincide.");
      }
      if (user.getPasswordHash() == null) {
        user.setPasswordHash(passwords.encode(initialPassword));
        users.save(user);
      }
    });
  }
}
