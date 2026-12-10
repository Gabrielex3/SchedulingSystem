package cl.barberia.system.security;

import cl.barberia.system.service.Accounts;
import jakarta.servlet.http.*;
import java.io.IOException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class OAuth2SuccessHandler implements AuthenticationSuccessHandler {

  private final Accounts accounts;

  @Value("${app.frontend}")
  private String frontend;

  private String frontendBaseUrl() {
    return frontend.replaceAll("/+$", "");
  }

  public void onAuthenticationSuccess(
    HttpServletRequest req,
    HttpServletResponse res,
    Authentication auth
  ) throws IOException {
    OidcUser u = (OidcUser) auth.getPrincipal();
    if (req.getSession(false) != null) req.getSession(false).invalidate();
    if (!Boolean.TRUE.equals(u.getEmailVerified())) {
      res.sendError(401);
      return;
    }
    res.setHeader("Cache-Control", "no-store");
    res.sendRedirect(
      frontendBaseUrl() +
        "/auth/callback#token=" +
        accounts.google(u.getEmail(), u.getSubject(), u.getFullName())
    );
  }
}
