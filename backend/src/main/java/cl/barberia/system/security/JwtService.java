package cl.barberia.system.security;

import cl.barberia.system.model.User;
import com.nimbusds.jose.*;
import com.nimbusds.jose.crypto.*;
import com.nimbusds.jwt.*;
import java.time.Instant;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

  private final byte[] key;

  public JwtService(@Value("${app.jwt}") String secret) {
    key = Base64.getDecoder().decode(secret);
    if (key.length < 32) throw new IllegalArgumentException(
      "JWT_SECRET requiere 32 bytes"
    );
  }

  public String issue(User u) {
    try {
      var claims = new JWTClaimsSet.Builder()
        .issuer("barberia")
        .subject(u.getId().toString())
        .claim("role", u.getRole())
        .expirationTime(Date.from(Instant.now().plusSeconds(3600)))
        .build();
      var token = new SignedJWT(new JWSHeader(JWSAlgorithm.HS256), claims);
      token.sign(new MACSigner(key));
      return token.serialize();
    } catch (JOSEException e) {
      throw new IllegalStateException(e);
    }
  }

  public Long verify(String value) {
    try {
      var token = SignedJWT.parse(value);
      if (
        !JWSAlgorithm.HS256.equals(token.getHeader().getAlgorithm()) ||
        !token.verify(new MACVerifier(key))
      ) return null;
      var c = token.getJWTClaimsSet();
      return "barberia".equals(c.getIssuer()) &&
        c.getExpirationTime().after(new Date())
        ? Long.valueOf(c.getSubject())
        : null;
    } catch (Exception invalid) {
      return null;
    }
  }
}
