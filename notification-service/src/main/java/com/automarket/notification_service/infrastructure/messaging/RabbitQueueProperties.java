package com.automarket.notification_service.infrastructure.messaging;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.rabbitmq")
public record RabbitQueueProperties(String exchange, String routingKey, String queue) {
}
