package com.eventzen.auth.security;

import com.eventzen.auth.user.UserEntity;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
  private final SecretKey secretKey;
  private final String issuer;
  private final long expiresMinutes;

  public JwtService(
      @Value("${app.jwt.secret}") String secret,
      @Value("${app.jwt.issuer}") String issuer,
      @Value("${app.jwt.expiresMinutes}") long expiresMinutes) {
    this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    this.issuer = issuer;
    this.expiresMinutes = expiresMinutes;
  }

  public String issueToken(UserEntity user) {
    var now = Instant.now();
    var exp = now.plusSeconds(expiresMinutes * 60);

    return Jwts.builder()
        .issuer(issuer)
        .subject(String.valueOf(user.getId()))
        .issuedAt(Date.from(now))
        .expiration(Date.from(exp))
        .claim("role", user.getRole().name())
        .claim("name", user.getName())
        .claim("email", user.getEmail())
        .signWith(secretKey, Jwts.SIG.HS256)
        .compact();
  }

  public JwtPrincipal verify(String token) {
    var jwt =
        Jwts.parser()
            .verifyWith(secretKey)
            .requireIssuer(issuer)
            .build()
            .parseSignedClaims(token);

    var claims = jwt.getPayload();
    var sub = claims.getSubject();
    var role = claims.get("role", String.class);
    var name = claims.get("name", String.class);
    var email = claims.get("email", String.class);
    return new JwtPrincipal(Long.parseLong(sub), role, name, email);
  }
}

