package cl.barberia.system.security;

import cl.barberia.system.service.Accounts;
import jakarta.servlet.http.*;
import java.io.IOException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
@RequiredArgsConstructor
@Slf4j
public class OAuth2LoginHandler implements AuthenticationSuccessHandler, AuthenticationFailureHandler {

  private final Accounts accounts;

  @Value("${app.frontend}")
  private String frontend;

  private String frontendBaseUrl() {
    return frontend.replaceAll("/+$", "");
  }

  @Override
  public void onAuthenticationSuccess(
    HttpServletRequest req,
    HttpServletResponse res,
    Authentication auth
  ) throws IOException {
    OidcUser u = (OidcUser) auth.getPrincipal();
    invalidateSession(req);
    if (!Boolean.TRUE.equals(u.getEmailVerified())) {
      redirect(res, "?error=google");
      return;
    }
    try {
      redirect(res, "#token=" + accounts.google(u.getEmail(), u.getSubject(), u.getFullName()));
    } catch (ResponseStatusException error) {
      if (error.getStatusCode().value() != 401) throw error;
      redirect(res, "?error=google_account");
    }
  }

  @Override
  public void onAuthenticationFailure(
    HttpServletRequest req,
    HttpServletResponse res,
    AuthenticationException failure
  ) throws IOException {
    if (failure instanceof OAuth2AuthenticationException oauthError) {
      log.warn("Error en el acceso con Google ({})", oauthError.getError().getErrorCode());
    }
    invalidateSession(req);
    redirect(res, "?error=google");
  }

  private void invalidateSession(HttpServletRequest request) {
    var session = request.getSession(false);
    if (session != null) session.invalidate();
  }

  private void redirect(HttpServletResponse response, String suffix) throws IOException {
    response.setHeader("Cache-Control", "no-store");
    response.sendRedirect(frontendBaseUrl() + "/auth/callback" + suffix);
  }
}
