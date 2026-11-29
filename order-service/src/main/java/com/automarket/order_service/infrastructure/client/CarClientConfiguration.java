package com.automarket.order_service.infrastructure.client;

import feign.Retryer;
import feign.codec.ErrorDecoder;
import org.springframework.context.annotation.Bean;

public class CarClientConfiguration {

	@Bean
	public ErrorDecoder errorDecoder() {
		return new CarClientErrorDecoder();
	}

	@Bean
	public Retryer retryer() {
		return Retryer.NEVER_RETRY;
	}

}
