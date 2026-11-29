package com.automarket.order_service.application.service;

import com.automarket.order_service.application.dto.OrderResponse;
import com.automarket.order_service.domain.exception.CarNotAvailableException;
import com.automarket.order_service.domain.exception.CarNotFoundException;
import com.automarket.order_service.domain.exception.CarServiceUnavailableException;
import com.automarket.order_service.domain.model.Order;
import com.automarket.order_service.domain.model.OrderStatus;
import com.automarket.order_service.infrastructure.client.CarClient;
import com.automarket.order_service.infrastructure.client.CarResponse;
import com.automarket.order_service.infrastructure.client.CarStatus;
import com.automarket.order_service.infrastructure.messaging.OrderEventPublisher;
import com.automarket.order_service.infrastructure.persistence.OrderRepository;
import feign.FeignException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

@Service
public class OrderService {

	private final CarClient carClient;
	private final OrderRepository orderRepository;
	private final OrderEventPublisher orderEventPublisher;
	private final TransactionTemplate transactionTemplate;

	public OrderService(CarClient carClient, OrderRepository orderRepository, OrderEventPublisher orderEventPublisher,
			PlatformTransactionManager transactionManager) {
		this.carClient = carClient;
		this.orderRepository = orderRepository;
		this.orderEventPublisher = orderEventPublisher;
		this.transactionTemplate = new TransactionTemplate(transactionManager);
		this.transactionTemplate.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
	}

	public OrderResponse createOrder(Long carId, String buyerEmail) {
		CarResponse car = loadAvailableCar(carId);
		try {
			carClient.markAsSold(carId);
		}
		catch (CarNotAvailableException | CarServiceUnavailableException exception) {
			persist(carId, buyerEmail, car.price(), OrderStatus.FAILED);
			throw exception;
		}
		catch (FeignException exception) {
			persist(carId, buyerEmail, car.price(), OrderStatus.FAILED);
			throw new CarServiceUnavailableException();
		}
		Order saved = persist(carId, buyerEmail, car.price(), OrderStatus.COMPLETED);
		orderEventPublisher.publishOrderCompleted(saved);
		return toResponse(saved);
	}

	@Transactional(readOnly = true)
	public List<OrderResponse> findByBuyer(String buyerEmail) {
		return orderRepository.findByBuyerEmail(buyerEmail).stream()
				.sorted(Comparator.comparing(Order::getCreatedAt).reversed())
				.map(this::toResponse)
				.toList();
	}

	private CarResponse loadAvailableCar(Long carId) {
		CarResponse car;
		try {
			car = carClient.getById(carId);
		}
		catch (CarNotFoundException | CarNotAvailableException | CarServiceUnavailableException exception) {
			throw exception;
		}
		catch (FeignException exception) {
			throw new CarServiceUnavailableException();
		}
		if (car.price() == null) {
			throw new CarServiceUnavailableException();
		}
		if (car.status() != CarStatus.AVAILABLE) {
			throw new CarNotAvailableException();
		}
		return car;
	}

	private Order persist(Long carId, String buyerEmail, BigDecimal price, OrderStatus status) {
		return transactionTemplate.execute(statusTransaction -> orderRepository.save(
				new Order(carId, buyerEmail, price, status)));
	}

	private OrderResponse toResponse(Order order) {
		return new OrderResponse(
				order.getId(),
				order.getCarId(),
				order.getBuyerEmail(),
				order.getPrice(),
				order.getStatus(),
				order.getCreatedAt());
	}

}
