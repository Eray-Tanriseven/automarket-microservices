package com.automarket.notification_service.infrastructure.messaging;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.amqp.rabbit.config.SimpleRabbitListenerContainerFactory;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.listener.ConditionalRejectingErrorHandler;
import org.springframework.amqp.support.converter.JacksonJavaTypeMapper;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.rabbitmq.autoconfigure.SimpleRabbitListenerContainerFactoryConfigurer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableConfigurationProperties(RabbitQueueProperties.class)
public class RabbitConfig {

	private static final Logger log = LoggerFactory.getLogger(RabbitConfig.class);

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

	@Bean
	public SimpleRabbitListenerContainerFactory rabbitListenerContainerFactory(
			SimpleRabbitListenerContainerFactoryConfigurer configurer, ConnectionFactory connectionFactory) {
		SimpleRabbitListenerContainerFactory factory = new SimpleRabbitListenerContainerFactory();
		configurer.configure(factory, connectionFactory);
		factory.setMissingQueuesFatal(false);
		factory.setDefaultRequeueRejected(false);
		factory.setRecoveryInterval(5000L);
		ConditionalRejectingErrorHandler rejectingErrorHandler = new ConditionalRejectingErrorHandler();
		factory.setErrorHandler(throwable -> {
			log.error("Bildirim mesajı işlenemedi, yeniden kuyruğa alınmayacak neden={}", throwable.toString());
			rejectingErrorHandler.handleError(throwable);
		});
		return factory;
	}

}
