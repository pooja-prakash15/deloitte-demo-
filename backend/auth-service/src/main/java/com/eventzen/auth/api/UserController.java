package com.eventzen.auth.api;

import com.eventzen.auth.security.JwtPrincipal;
import com.eventzen.auth.user.UserRepository;
import com.eventzen.auth.user.UserRole;
import com.eventzen.auth.user.UserStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {
  private final UserRepository userRepository;

  public UserController(UserRepository userRepository) {
    this.userRepository = userRepository;
  }

  @GetMapping("/me")
  public ResponseEntity<?> me(Authentication auth) {
    var p = (JwtPrincipal) auth.getPrincipal();
    return ResponseEntity.ok(new MeResponse(p.userId(), p.role(), p.name(), p.email()));
  }

  public record MeResponse(Long userId, String role, String name, String email) {}

  @GetMapping
  @PreAuthorize("hasRole('ADMIN')")
  public List<UserRow> list() {
    return userRepository.findAll().stream()
        .sorted((a, b) -> Long.compare(b.getId(), a.getId()))
        .map(u -> new UserRow(u.getId(), u.getName(), u.getEmail(), u.getRole().name(), u.getStatus().name()))
        .toList();
  }

  public record UserRow(Long id, String name, String email, String role, String status) {}

  public record UpdateUserRequest(UserRole role, UserStatus status, @Size(max = 120) String name) {}

  @PutMapping("/{id}")
  @PreAuthorize("hasRole('ADMIN')")
  public ResponseEntity<?> update(@PathVariable Long id, @Valid @RequestBody UpdateUserRequest req) {
    var userOpt = userRepository.findById(id);
    if (userOpt.isEmpty()) return ResponseEntity.notFound().build();
    var user = userOpt.get();

    if (req.role() != null) user.setRole(req.role());
    if (req.status() != null) user.setStatus(req.status());
    if (req.name() != null && !req.name().isBlank()) user.setName(req.name().trim());

    userRepository.save(user);
    return ResponseEntity.ok(new AuthController.ApiMessage("ok"));
  }
}

