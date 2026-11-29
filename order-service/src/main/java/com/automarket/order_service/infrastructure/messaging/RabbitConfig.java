package com.automarket.order_service.infrastructure.messaging;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.amqp.support.converter.JacksonJavaTypeMapper;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableConfigurationProperties(RabbitQueueProperties.class)
public class RabbitConfig {

	@Bean
	public MessageConverter jacksonMessageConverter() {
		JacksonJsonMessageConverter converter = new JacksonJsonMessageConverter();
		converter.setTypePrecedence(JacksonJavaTypeMapper.TypePrecedence.INFERRED);
		return converter;
	}

	@Bean
	public DirectExchange orderEventsExchange(RabbitQueueProperties properties) {
		return new DirectExchange(properties.exchange(), true, false);
	}

	@Bean
	public Queue orderCompletedQueue(RabbitQueueProperties properties) {
		return QueueBuilder.durable(properties.queue()).build();
	}

	@Bean
	public Binding orderCompletedBinding(Queue orderCompletedQueue, DirectExchange orderEventsExchange,
			RabbitQueueProperties properties) {
		return BindingBuilder.bind(orderCompletedQueue).to(orderEventsExchange).with(properties.routingKey());
	}

}
