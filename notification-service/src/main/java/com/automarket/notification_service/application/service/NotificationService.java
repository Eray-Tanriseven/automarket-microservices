package com.automarket.notification_service.application.service;

import com.automarket.notification_service.infrastructure.messaging.OrderCompletedEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

	private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

	public void notifyOrderCompleted(OrderCompletedEvent event) {
		log.info(
				"SİPARİŞ TAMAMLANDI BİLDİRİMİ orderId={} carId={} buyerEmail={} price={} sonuc=aliciya e-posta bildirimi gonderildi (simulasyon)",
				event.orderId(),
				event.carId(),
				event.buyerEmail(),
				event.price());
	}

}
