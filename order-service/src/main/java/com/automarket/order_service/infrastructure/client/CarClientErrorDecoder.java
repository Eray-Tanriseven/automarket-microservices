package com.automarket.order_service.infrastructure.client;

import com.automarket.order_service.domain.exception.CarNotAvailableException;
import com.automarket.order_service.domain.exception.CarNotFoundException;
import com.automarket.order_service.domain.exception.CarServiceUnavailableException;
import feign.Response;
import feign.codec.ErrorDecoder;

public class CarClientErrorDecoder implements ErrorDecoder {

	@Override
	public Exception decode(String methodKey, Response response) {
		try {
			int status = response.status();
			if (status == 404) {
				return new CarNotFoundException();
			}
			if (status == 409) {
				return new CarNotAvailableException();
			}
			return new CarServiceUnavailableException();
		}
		finally {
			response.close();
		}
	}

}
