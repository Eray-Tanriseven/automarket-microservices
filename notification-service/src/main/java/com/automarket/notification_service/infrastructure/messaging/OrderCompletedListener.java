package com.automarket.notification_service.infrastructure.messaging;

import com.automarket.notification_service.application.service.NotificationService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class OrderCompletedListener {

	private final NotificationService notificationService;

	public OrderCompletedListener(NotificationService notificationService) {
		this.notificationService = notificationService;
	}

	@RabbitListener(queues = "${app.rabbitmq.queue}")
	public void handle(OrderCompletedEvent event) {
		notificationService.notifyOrderCompleted(event);
	}

}
