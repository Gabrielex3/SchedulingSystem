package cl.barberia.system.service;

import cl.barberia.system.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class InitialAdminSetup implements CommandLineRunner {

  private static final String ADMIN_EMAIL = "fernandoperez@gmail.com";

  private final UserRepository users;
  private final PasswordEncoder passwords;

  @Value("${app.initial-admin.password:}")
  private String initialPassword;

  @Override
  public void run(String... args) {
    var admin = users.findByEmail(ADMIN_EMAIL).orElseThrow(() ->
      new IllegalStateException("No se encontró el administrador inicial.")
    );
    if (!"ADMIN".equals(admin.getRole())) {
      throw new IllegalStateException("La cuenta inicial no tiene rol ADMIN.");
    }
    if (admin.getPasswordHash() == null) {
      if (initialPassword == null || initialPassword.length() < 10 || initialPassword.length() > 72) {
        throw new IllegalStateException(
          "Configura INITIAL_ADMIN_PASSWORD con una contraseña de 10 a 72 caracteres."
        );
      }
      admin.setPasswordHash(passwords.encode(initialPassword));
      users.save(admin);
    }
  }
}
