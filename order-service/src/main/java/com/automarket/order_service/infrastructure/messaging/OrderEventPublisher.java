package com.automarket.order_service.infrastructure.messaging;

import com.automarket.order_service.domain.model.Order;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class OrderEventPublisher {

	private static final Logger log = LoggerFactory.getLogger(OrderEventPublisher.class);

	private final RabbitTemplate rabbitTemplate;
	private final RabbitQueueProperties properties;

	public OrderEventPublisher(RabbitTemplate rabbitTemplate, RabbitQueueProperties properties) {
		this.rabbitTemplate = rabbitTemplate;
		this.properties = properties;
	}

	public void publishOrderCompleted(Order order) {
		OrderCompletedEvent event = new OrderCompletedEvent(
				order.getId(),
				order.getCarId(),
				order.getBuyerEmail(),
				order.getPrice());
		try {
			rabbitTemplate.convertAndSend(properties.exchange(), properties.routingKey(), event);
		}
		catch (Exception exception) {
			log.warn("Sipariş tamamlandı olayı yayınlanamadı orderId={} neden={}", order.getId(), exception.toString());
		}
	}

}
