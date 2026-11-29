package com.automarket.order_service.application.dto;

import com.automarket.order_service.domain.model.OrderStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record OrderResponse(
		Long id,
		Long carId,
		String buyerEmail,
		BigDecimal price,
		OrderStatus status,
		LocalDateTime createdAt) {
}
