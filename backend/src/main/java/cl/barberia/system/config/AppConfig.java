package cl.barberia.system.config;

import com.mercadopago.MercadoPagoConfig;
import io.swagger.v3.oas.annotations.*;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.security.*;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.web.cors.*;

@Configuration
@OpenAPIDefinition(security = @SecurityRequirement(name = "bearer"))
@SecurityScheme(
  name = "bearer",
  type = SecuritySchemeType.HTTP,
  scheme = "bearer",
  bearerFormat = "JWT"
)
public class AppConfig {

  AppConfig(@Value("${app.mp-token}") String token) {
    MercadoPagoConfig.setAccessToken(token);
  }

  @Bean
  CorsConfigurationSource corsConfigurationSource(
    @Value("${app.frontend}") String origin
  ) {
    var c = new CorsConfiguration();
    c.setAllowedOrigins(List.of(origin));
    c.setAllowedHeaders(List.of("Content-Type", "Authorization"));
    c.setAllowedMethods(List.of("GET", "PUT", "POST", "PATCH", "DELETE", "OPTIONS"));
    var source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", c);
    return source;
  }
}
