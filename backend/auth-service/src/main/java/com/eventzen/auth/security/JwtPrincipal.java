package com.eventzen.auth.security;

public record JwtPrincipal(Long userId, String role, String name, String email) {}

