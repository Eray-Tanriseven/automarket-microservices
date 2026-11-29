package com.automarket.notification_service.infrastructure.messaging;

import java.math.BigDecimal;

public record OrderCompletedEvent(Long orderId, Long carId, String buyerEmail, BigDecimal price) {
}
