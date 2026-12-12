package cl.barberia.system.security;

import static org.springframework.security.config.Customizer.withDefaults;

import cl.barberia.system.repository.UserRepository;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.*;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

  @Bean
  PasswordEncoder passwords() {
    return new BCryptPasswordEncoder();
  }

  @Bean
  SecurityFilterChain security(
    HttpSecurity h,
    JwtService jwt,
    UserRepository users,
    OAuth2LoginHandler handler
  ) throws Exception {
    return h
      .csrf(c -> c.disable())
      .cors(withDefaults())
      .sessionManagement(s ->
        s.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
      )
      .authorizeHttpRequests(a ->
        a
          .requestMatchers(
            "/api/public/**",
            "/api/guest/**",
            "/api/auth/**",
            "/api/payments/webhook",
            "/api/payments/confirm",
            "/oauth2/**",
            "/login/**",
            "/swagger-ui/**",
            "/swagger-ui.html",
            "/v3/api-docs/**"
          )
          .permitAll()
          .requestMatchers("/api/admin/**")
          .hasRole("ADMIN")
          .requestMatchers("/api/barber/**")
          .hasRole("BARBER")
          .requestMatchers("/api/client/guest/**")
          .permitAll()
          .requestMatchers("/api/client/**")
          .hasRole("CLIENT")
          .anyRequest()
          .authenticated()
      )
      .exceptionHandling(e ->
        e
          .authenticationEntryPoint((q, r, x) -> error(r, 401))
          .accessDeniedHandler((q, r, x) -> error(r, 403))
      )
      .oauth2Login(o -> o.successHandler(handler).failureHandler(handler))
      .addFilterBefore(
        new JwtAuthenticationFilter(jwt, users),
        UsernamePasswordAuthenticationFilter.class
      )
      .build();
  }

  private static void error(
    jakarta.servlet.http.HttpServletResponse res,
    int code
  ) throws java.io.IOException {
    res.setStatus(code);
    res.setContentType("application/json");
    res
      .getWriter()
      .write("{\"status\":" + code + ",\"message\":\"Acceso denegado\"}");
  }
}
