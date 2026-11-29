package com.automarket.user_service.application.dto;

import com.automarket.user_service.domain.model.Role;

public record AuthResponse(String token, String email, String fullName, Role role) {
}
