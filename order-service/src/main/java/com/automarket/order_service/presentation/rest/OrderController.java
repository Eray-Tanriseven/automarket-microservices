package com.automarket.order_service.presentation.rest;

import com.automarket.order_service.application.dto.OrderCreateRequest;
import com.automarket.order_service.application.dto.OrderResponse;
import com.automarket.order_service.application.service.OrderService;
import com.automarket.order_service.domain.exception.MissingUserEmailException;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

	private final OrderService orderService;

	public OrderController(OrderService orderService) {
		this.orderService = orderService;
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public OrderResponse create(@Valid @RequestBody OrderCreateRequest request,
			@RequestHeader(name = "X-User-Email", required = false) String buyerEmail) {
		return orderService.createOrder(request.carId(), requireEmail(buyerEmail));
	}

	@GetMapping("/my")
	public List<OrderResponse> findMine(@RequestHeader(name = "X-User-Email", required = false) String buyerEmail) {
		return orderService.findByBuyer(requireEmail(buyerEmail));
	}

	private String requireEmail(String buyerEmail) {
		if (buyerEmail == null || buyerEmail.isBlank()) {
			throw new MissingUserEmailException();
		}
		return buyerEmail.trim();
	}

}
