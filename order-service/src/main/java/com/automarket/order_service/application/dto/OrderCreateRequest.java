package com.automarket.order_service.application.dto;

import jakarta.validation.constraints.NotNull;

public record OrderCreateRequest(@NotNull(message = "Araba kimliği zorunludur") Long carId) {
}
