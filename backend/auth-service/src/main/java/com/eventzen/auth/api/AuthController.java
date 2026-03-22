package com.eventzen.auth.api;

import com.eventzen.auth.security.JwtService;
import com.eventzen.auth.user.UserEntity;
import com.eventzen.auth.user.UserRepository;
import com.eventzen.auth.user.UserRole;
import com.eventzen.auth.user.UserStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final JwtService jwtService;

  public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
    this.jwtService = jwtService;
  }

  @GetMapping("/ping")
  public ResponseEntity<?> ping() {
    return ResponseEntity.ok().body(new ApiMessage("ok"));
  }

  public record RegisterRequest(
      @NotBlank @Size(max = 120) String name,
      @NotBlank @Email @Size(max = 190) String email,
      @NotBlank @Size(min = 6, max = 100) String password,
      UserRole role) {}

  @PostMapping("/register")
  public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req) {
    if (userRepository.findByEmail(req.email().toLowerCase()).isPresent()) {
      return ResponseEntity.badRequest().body(new ApiMessage("Email already exists"));
    }

    var user = new UserEntity();
    user.setName(req.name().trim());
    user.setEmail(req.email().toLowerCase().trim());
    user.setPasswordHash(passwordEncoder.encode(req.password()));
    user.setRole(req.role() == null ? UserRole.CUSTOMER : req.role());
    user.setStatus(UserStatus.ACTIVE);

    userRepository.save(user);

    var token = jwtService.issueToken(user);
    return ResponseEntity.ok().body(new TokenResponse(token, user.getRole().name(), user.getName(), user.getEmail(), user.getId()));
  }

  public record LoginRequest(@NotBlank @Email @Size(max = 190) String email, @NotBlank String password) {}

  @PostMapping("/login")
  public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req) {
    var userOpt = userRepository.findByEmail(req.email().toLowerCase().trim());
    if (userOpt.isEmpty()) return ResponseEntity.status(401).body(new ApiMessage("Invalid credentials"));

    var user = userOpt.get();
    if (user.getStatus() == UserStatus.BLOCKED) {
      return ResponseEntity.status(403).body(new ApiMessage("User is blocked"));
    }
    if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
      return ResponseEntity.status(401).body(new ApiMessage("Invalid credentials"));
    }

    var token = jwtService.issueToken(user);
    return ResponseEntity.ok().body(new TokenResponse(token, user.getRole().name(), user.getName(), user.getEmail(), user.getId()));
  }

  public record TokenResponse(String token, String role, String name, String email, Long userId) {}

  public record ApiMessage(String message) {}
}

