package com.automarket.order_service.infrastructure.persistence;

import com.automarket.order_service.domain.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

	List<Order> findByBuyerEmail(String buyerEmail);

}
