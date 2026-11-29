package com.automarket.order_service.infrastructure.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;

@FeignClient(name = "car-service", configuration = CarClientConfiguration.class)
public interface CarClient {

	@GetMapping("/api/cars/{id}")
	CarResponse getById(@PathVariable("id") Long id);

	@PutMapping("/api/cars/{id}/sold")
	CarResponse markAsSold(@PathVariable("id") Long id);

}
