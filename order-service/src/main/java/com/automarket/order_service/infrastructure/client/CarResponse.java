package com.automarket.order_service.infrastructure.client;

import java.math.BigDecimal;

public record CarResponse(Long id, BigDecimal price, CarStatus status) {
}
