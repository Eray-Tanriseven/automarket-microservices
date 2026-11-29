package com.automarket.user_service.application.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
		@NotBlank(message = "Ad soyad boş olamaz") String fullName,
		@NotBlank(message = "E-posta boş olamaz") @Email(message = "Geçerli bir e-posta girin") String email,
		@NotBlank(message = "Şifre boş olamaz") @Size(min = 8, message = "Şifre en az 8 karakter olmalıdır") String password) {
}
