<div align="center">

# AutoMarket

Araç ilanı, kimlik ve sipariş ayrı servislerde yürür.

Mikroservis tabanlı bir araç satış platformu: tarayıcı Nginx üzerinden gelir, API Gateway JWT doğrular, sipariş car-service üzerinde kilitli bir stok güncellemesi ve RabbitMQ üzerinden bildirim üretir.

</div>

**English summary.** AutoMarket is a portfolio microservices system for listing and buying cars. A React UI is served by Nginx and talks only to its own origin; `/api` is reverse-proxied to a Spring Cloud Gateway that checks JWTs and routes to Eureka-registered services. Each stateful service has its own PostgreSQL database. Placing an order calls car-service over OpenFeign, locks the listing with `PESSIMISTIC_WRITE`, then publishes an `order.completed` event that notification-service consumes. GitHub Actions builds and tests the services and the UI; it does not deploy.

<p align="center">

[![CI](https://github.com/Eray-Tanriseven/automarket-microservices/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Eray-Tanriseven/automarket-microservices/actions/workflows/ci.yml)

[![Java](https://img.shields.io/badge/Java-25-007396?style=flat-square&logo=openjdk&logoColor=white)](https://github.com/Eray-Tanriseven/automarket-microservices)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.2.0-6DB33F?style=flat-square&logo=springboot&logoColor=white)](https://github.com/Eray-Tanriseven/automarket-microservices)
[![Spring Cloud](https://img.shields.io/badge/Spring%20Cloud-2026.0.0-6DB33F?style=flat-square&logo=spring&logoColor=white)](https://github.com/Eray-Tanriseven/automarket-microservices)
[![React](https://img.shields.io/badge/React-19.3.1-149ECA?style=flat-square&logo=react&logoColor=white)](https://github.com/Eray-Tanriseven/automarket-microservices)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0.2-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://github.com/Eray-Tanriseven/automarket-microservices)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.3.5-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://github.com/Eray-Tanriseven/automarket-microservices)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://github.com/Eray-Tanriseven/automarket-microservices)
[![RabbitMQ](https://img.shields.io/badge/RabbitMQ-management-FF6600?style=flat-square&logo=rabbitmq&logoColor=white)](https://github.com/Eray-Tanriseven/automarket-microservices)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)](https://github.com/Eray-Tanriseven/automarket-microservices)
[![GCP](https://img.shields.io/badge/GCP-Compute%20Engine-4285F4?style=flat-square&logo=googlecloud&logoColor=white)](https://github.com/Eray-Tanriseven/automarket-microservices)

</p>

## İçindekiler

- [Canlı demo](#canli-demo)
- [Sistem mimarisi](#sistem-mimarisi)
- [Öne çıkan mühendislik kararları](#one-cikan-muhendislik-kararlari)
- [Teknoloji yığını](#teknoloji-yigini)
- [Proje yapısı](#proje-yapisi)
- [Yerel kurulum](#yerel-kurulum)
- [Testler ve CI](#testler-ve-ci)
- [API referansı](#api-referansi)
- [Tasarım ödünleşimleri](#tasarim-odunlesimleri)
- [İletişim](#iletisim)

<a id="canli-demo"></a>

## Canlı demo

Canlı kopya GCP Compute Engine üzerindedir. Hazır kullanıcı hesabı yoktur; kayıt ekranından kendi hesabınızı açın.

| Yüzey | Adres |
| --- | --- |
| Web arayüzü (Nginx, port 80) | http://35.195.65.91 |
| API Gateway (port 8080) | http://35.195.65.91:8080 |
| Eureka (port 8761) | http://35.195.65.91:8761 |
| RabbitMQ Management (port 15672) | http://35.195.65.91:15672 |

Maliyet nedeniyle makine demo saatleri dışında durdurulmuş olabilir. Açılmazsa [iletişim](#iletisim) yer tutucusundaki kanaldan yazın. RabbitMQ paneli için kullanıcı adı ve şifre bu dosyada yoktur.

**30 saniyede keşfet.** Arayüzü açın, kayıt olun, bir ilan ekleyin, vitrinde görün, satıştaki araçta satın almayı onaylayın. Kart durumu `SOLD` olur. Bildirim, `notification-service` logunda `order.completed` kuyruğundan gelir.

<a id="sistem-mimarisi"></a>

## Sistem mimarisi

<p align="center">
  <img src="docs/architecture.png" alt="API Gateway, üç iş servisi, Eureka, RabbitMQ ve notification-service" width="720">
</p>

<p align="center"><em>Depodaki mimari çizimi. Tarayıcının önündeki Nginx ve frontend bu görselde yok; canlı giriş <a href="frontend/nginx.conf">frontend/nginx.conf</a> üzerinden.</em></p>

Çizimdeki oklar kodla uyumludur: gateway üç iş servisine gider, `order-service` `car-service`'i OpenFeign ile çağırır, tamamlanan sipariş RabbitMQ'ya yazılır, `notification-service` kuyruğu dinler. Kesikli çizgiler Eureka kaydını gösterir. Her JPA servisinin kendi PostgreSQL veritabanı vardır.

| Servis | Dış port | İç port | Veritabanı | Sorumluluk |
| --- | --- | --- | --- | --- |
| frontend (Nginx) | 80 | 80 | — | Statik arayüz ve `/api` reverse proxy |
| api-gateway | 8080 | 8080 | — | JWT, rota, `X-User-Email` ve `X-User-Role` |
| discovery-server | 8761 | 8761 | — | Netflix Eureka |
| user-service | yok | 8082 | `user_db` (`postgres-user`) | Kayıt ve giriş |
| car-service | yok | 8081 | `car_db` (`postgres-car`) | İlan ve satış kilidi |
| order-service | yok | 8083 | `order_db` (`postgres-order`) | Sipariş ve olay yayını |
| notification-service | yok | 8084 | — | Tamamlanan sipariş bildirimi |
| postgres-car / user / order | yok (`docker-compose.dev.yml` ile 5432, 5433, 5434) | 5432 | — | Database-per-service |
| rabbitmq | 15672 (AMQP 5672 dışarı kapalı; dev dosyasında 5672 açılır) | 5672 | — | `order.events` exchange |

Ana Compose dosyasında dışarı açık portlar 80, 8080, 8761 ve 15672'dir. İş servisleri ve PostgreSQL yalnızca `automarket-network` içinden erişilir. Volume adları: `postgres_data`, `user_db_data`, `order_db_data`, `rabbitmq_data`.

### Satın alma akışı

```mermaid
sequenceDiagram
  actor Browser
  participant Nginx
  participant Gateway as api-gateway
  participant Order as order-service
  participant Car as car-service
  participant MQ as RabbitMQ
  participant Notify as notification-service
  Browser->>Nginx: POST /api/orders
  Nginx->>Gateway: /api/orders aynı yol
  Gateway->>Gateway: Bearer JWT doğrula
  Gateway->>Order: X-User-Email ve X-User-Role
  Order->>Car: Feign GET /api/cars/{id}
  Order->>Car: Feign PUT /api/cars/{id}/sold
  Car->>Car: PESSIMISTIC_WRITE, durum SOLD
  Order->>Order: COMPLETED kaydı commit
  Order->>MQ: exchange order.events
  MQ->>Notify: kuyruk order.completed
  Order-->>Browser: 201
```

Feign çağrısı gateway'den geçmez; `order-service` Eureka adıyla `car-service`'e gider. Yayın, kayıt commit edildikten sonra olur. Broker hatası yakalanır ve 201 yanıtı değiştirilmez. `FAILED` siparişte olay yayınlanmaz.

<a id="one-cikan-muhendislik-kararlari"></a>

## Öne çıkan mühendislik kararları

### IP'den bağımsız arayüz

Tarayıcı her zaman sayfanın origin'ine `/api` çağırır. Nginx bu öneki Docker DNS adıyla `api-gateway:8080` hedefine, yolu bozmadan iletir. Sunucu adresi değişince frontend derlemesi değişmez. Yerelde Vite aynı öneki geliştirme proxy'sine verir. Bakın: [frontend/nginx.conf](frontend/nginx.conf), [frontend/vite.config.ts](frontend/vite.config.ts).

### Eşzamanlı satış

İki alıcı aynı ilanı birden işaretlemesin diye `markAsSold` yazma işleminde satırı `PESSIMISTIC_WRITE` ile kilitler. Satır zaten `SOLD` ise 409 döner. Bakın: [CarRepository.java](car-service/src/main/java/com/automarket/car_service/infrastructure/persistence/CarRepository.java), [CarService.java](car-service/src/main/java/com/automarket/car_service/application/service/CarService.java).

### Merkezi JWT

Gateway, istemcinin gönderdiği `X-User-Email` ve `X-User-Role` başlıklarını siler. Jeton geçerliyse subject'i e-posta, `role` claim'ini rol olarak yeniden yazar. Herkese açık yollar: `/api/auth/**`, `GET /api/cars` ve `GET /api/cars/{sayı}`. Diğer `/api` istekleri Bearer ister. Bakın: [JwtAuthenticationFilter.java](api-gateway/src/main/java/com/automarket/api_gateway/security/JwtAuthenticationFilter.java).

`role` claim'i iletilir. `user-service` kayıtta rolü `USER` yapar. İş servislerinde `ADMIN` ile `USER` için ayrı bir yetki kuralı yoktur.

### Hibrit iletişim

Stok güncellemesi senkron ve Feign iledir: [CarClient.java](order-service/src/main/java/com/automarket/order_service/infrastructure/client/CarClient.java). Bildirim asenkrondur. Exchange, routing key ve kuyruk adı `order.events` / `order.completed` / `order.completed`. Yayın [OrderEventPublisher.java](order-service/src/main/java/com/automarket/order_service/infrastructure/messaging/OrderEventPublisher.java) içindedir ve yalnızca `COMPLETED` kayıttan sonra [OrderService.java](order-service/src/main/java/com/automarket/order_service/application/service/OrderService.java) tarafından çağrılır. Broker kapalıysa olay loglanır; HTTP yanıtı 201 olarak kalır. Dinleyici: [OrderCompletedListener.java](notification-service/src/main/java/com/automarket/notification_service/infrastructure/messaging/OrderCompletedListener.java). Outbox yoktur; bkz. [ödünleşimler](#tasarim-odunlesimleri).

### Docker

Her Java servisinin ve frontend'in multi-stage Dockerfile'ı vardır. Compose `docker` Spring profilini açar, sağlık kontrolü geçmeden bağımlıyı başlatmaz ve hepsini `automarket-network` ağına bağlar. Sır: veritabanları, RabbitMQ ve Eureka bağımsız; car ve user kendi veritabanı ile Eureka'yı bekler; notification RabbitMQ ve Eureka'yı; order ayrıca car-service'i; gateway user, car ve order'ı; frontend gateway'i bekler. Bakın: [docker-compose.yml](docker-compose.yml).

<a id="ci-ve-proje-takibi"></a>

### CI ve proje takibi

[ci.yml](.github/workflows/ci.yml) `main` push, `main` pull request ve elle çalıştırmada tetiklenir. `prepare` altı Java servisini matrix olarak üretir. `build-and-test` her serviste `mvnw verify` çalıştırır (`fail-fast: false`). `docker-build` aynı matrix ile imajı derler, registry'ye push etmez. Ayrı `frontend` job'u `npm run lint`, `npm run build` ve frontend imaj derlemesini yapar. Otomatik deploy adımı yoktur.

Jira Kanban ve Confluence kullanımı bu depoda bağlantılanmamıştır.

<!-- TODO: Jira board URL -->
<!-- TODO: Confluence URL -->

<a id="teknoloji-yigini"></a>

## Teknoloji yığını

| Katman | Seçim | Kaynak |
| --- | --- | --- |
| Backend | Java 25, Spring Boot 4.2.0, Spring Cloud 2026.0.0 | her servisin `pom.xml` |
| Gateway | `spring-cloud-starter-gateway-server-webmvc`, jjwt 0.12.6 | [api-gateway/pom.xml](api-gateway/pom.xml) |
| Kimlik | Spring Security, jjwt 0.12.6 | [user-service/pom.xml](user-service/pom.xml) |
| Veri | Spring Data JPA, PostgreSQL 16 (`postgres:16-alpine`) | Compose ve JPA servisleri |
| Test veritabanı | H2, yalnızca `test` scope (car, user, order) | ilgili `pom.xml` |
| Servis çağrısı | OpenFeign (`order-service`) | [order-service/pom.xml](order-service/pom.xml) |
| Mesajlaşma | Spring AMQP, `rabbitmq:management` (imaj etiketi sürümsüz) | Compose |
| Keşif | Netflix Eureka Server / Client | discovery ve istemci pom'ları |
| Frontend | React 19.3.1, TypeScript 7.0.2, Vite 8, Tailwind CSS 4.3.5, React Router 8.5.3, TanStack Query 5, React Hook Form 7, Zod 4 | [frontend/package.json](frontend/package.json) |
| Çalışma zamanı | Node.js 26 (`engines` ve frontend Dockerfile) | [frontend/package.json](frontend/package.json) |
| Dağıtım | Docker Compose, GitHub Actions, canlıda GCP Compute Engine | Compose, CI, canlı demo |

<a id="proje-yapisi"></a>

## Proje yapısı

```text
.
├── api-gateway/          JWT filtresi ve lb:// rotalar
├── car-service/          İlanlar, car_db, satış kilidi
├── discovery-server/     Eureka
├── docs/                 architecture.png
├── frontend/             React arayüz, Nginx, Dockerfile
├── notification-service/ order.completed dinleyicisi
├── order-service/        Feign, order_db, olay yayını
├── user-service/         Kayıt, giriş, user_db
├── .github/workflows/    ci.yml
├── docker-compose.yml    Tüm yığın, docker profili
├── docker-compose.dev.yml  DB ve AMQP dış portları
├── .env.example          Değişken adları
└── README.md
```

<a id="yerel-kurulum"></a>

## Yerel kurulum

Ön koşullar: Docker Compose, isteğe bağlı Java 25 ve Maven wrapper (servis klasörlerindeki `mvnw`), frontend için Node.js 26.

1. `.env.example` dosyasını `.env` olarak kopyalayın.
2. Şu adları doldurun: `DB_USERNAME`, `DB_PASSWORD`, `RABBITMQ_USERNAME`, `RABBITMQ_PASSWORD`, `JWT_SECRET`. `JWT_SECRET` en az 32 baytlık rastgele bir değer olsun. Değerleri bu depoya yazmayın.
3. Yığını kaldırın:

```bash
docker compose up -d --build
```

Yerel adresler: arayüz `http://localhost`, gateway `http://localhost:8080`, Eureka `http://localhost:8761`, RabbitMQ paneli `http://localhost:15672`. İş servisleri (8081–8084) ve PostgreSQL bu komutta dışarı açılmaz.

### Yalnızca altyapı, servisler IDE'den

`application.properties` dosyaları localhost üzerindeki dış portları kullanır. Dev override bu portları yayınlar:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up postgres-car postgres-user postgres-order rabbitmq
```

Açılan eşlemeler: car `5432`, user `5433`, order `5434`, AMQP `5672`. Java servislerini IDE'den, arayüzü `frontend` içinde `npm ci` ardından `npm run dev` ile başlatın. Vite `/api` isteklerini aynı makinede 8080 portuna iletir. Ayrıntı: [frontend/README.md](frontend/README.md).

### Sorun giderme

- Eureka panelinde istemciler görünene kadar gateway 404 veya boş vitrin verebilir. Healthcheck sırası bunu Compose'ta bekletir; IDE akışında Eureka'yı önce başlatın.
- 80, 8080, 8761 veya 15672 doluysa Compose ilgili servisi ayağa kaldırmaz.
- Dev dosyası olmadan 5432–5434 ve 5672 dışarı kapalıdır. IDE servisleri bu portlara bağlanamaz.
- `JWT_SECRET` boş veya 32 bayttan kısaysa user-service ve gateway açılmaz. İki servis aynı değişkeni kullanır.
- Eski veritabanı konteynerleri aynı volume adını tutuyorsa yeni adlarla (`postgres-car`, `postgres-user`, `postgres-order`) çakışabilir. Volume adlarını değiştirmeyin.

<a id="testler-ve-ci"></a>

## Testler ve CI

Java servislerinde iş kuralı paketi yok. Her birinde `contextLoads` bağlam testi vardır. car, user ve order test profili PostgreSQL yerine H2 kullanır; CI bu üçü için konteyner başlatmaz. Komut, servis klasöründe:

```bash
./mvnw -B -ntp verify
```

Frontend:

```bash
npm run lint
npm run build
```

`lint` Oxlint, `build` `tsc -b` ve Vite üretim derlemesidir. CI özeti [yukarıda](#ci-ve-proje-takibi).

<a id="api-referansi"></a>

## API referansı

Gateway rotaları: `/api/cars/**` → car-service, `/api/auth/**` → user-service, `/api/orders/**` → order-service. Hata gövdesi `status`, `error`, `message`, `timestamp` alanlarından oluşur. Bean validation mesajları `alan: mesaj` biçiminde `message` içinde birleşir.

Örneklerde `BASE_URL` yerel gateway'dir (`http://localhost:8080`) veya Nginx origin'idir (`http://localhost`). Canlı IP bu örneklerde kullanılmaz.

```bash
curl -s -X POST "$BASE_URL/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Ada Lovelace","email":"ada@example.com","password":"en-az-8-karakter"}'

curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"ada@example.com","password":"en-az-8-karakter"}'

curl -s "$BASE_URL/api/cars" \
  -H "Authorization: Bearer $TOKEN"
```

Korumalı çağrıda `Authorization: Bearer <token>` gönderin. Sipariş gövdesine alıcı e-postası koymayın; gateway başlığı yazar.

<details>
<summary>Auth (user-service)</summary>

| Metot | Yol | Auth | İstek | Başarı | Hatalar |
| --- | --- | --- | --- | --- | --- |
| POST | `/api/auth/register` | Herkese açık | `RegisterRequest`: `fullName`, `email`, `password` (min 8) | 201 `AuthResponse`: `token`, `email`, `fullName`, `role` | 400, 409 |
| POST | `/api/auth/login` | Herkese açık | `LoginRequest`: `email`, `password` | 200 `AuthResponse` | 400, 401 |

Kayıt rolü istemciden alınmaz; servis `USER` atar.

</details>

<details>
<summary>Cars (car-service)</summary>

| Metot | Yol | Auth | İstek | Başarı | Hatalar |
| --- | --- | --- | --- | --- | --- |
| GET | `/api/cars` | Herkese açık | — | 200 `Car` listesi (sayfa değil) | — |
| GET | `/api/cars/{id}` | Herkese açık | — | 200 `Car` | 404 |
| POST | `/api/cars` | JWT | `CarCreateRequest`: `brand`, `model`, `year` (1886–2100), `price` (&gt; 0), `mileage` (≥ 0), `fuelType`, `transmission` | 201 `Car` | 400, 401 |
| PUT | `/api/cars/{id}/sold` | JWT. Dahili: Feign de bu yolu çağırır | — | 200 `Car` (`SOLD`) | 401, 404, 409 |

`Car`: `id`, `brand`, `model`, `year`, `price`, `mileage`, `fuelType`, `transmission`, `status` (`AVAILABLE` veya `SOLD`), `createdAt`. Görsel ve ilan sahibi alanı yoktur. `fuelType` ve `transmission` enum değildir.

</details>

<details>
<summary>Orders (order-service)</summary>

| Metot | Yol | Auth | İstek | Başarı | Hatalar |
| --- | --- | --- | --- | --- | --- |
| POST | `/api/orders` | JWT | `OrderCreateRequest`: `carId` | 201 `Order` | 400, 401, 404, 409, 503 |
| GET | `/api/orders/my` | JWT | — | 200 `Order` listesi (çağıranın e-postası) | 401 |

`Order`: `id`, `carId`, `buyerEmail`, `price`, `status` (`COMPLETED` veya `FAILED`), `createdAt`. 404 ilan yok, 409 ilan satışa uygun değil, 503 car-service'e ulaşılamadı. Ulaşılamama ve satış çatışmasında `FAILED` satırı da yazılır.

</details>

<a id="tasarim-odunlesimleri"></a>

## Tasarım ödünleşimleri

- Olay, commit'ten sonra ve try/catch içinde yayınlanır. Outbox veya dağıtık transaction yoktur. Broker o anda kapalıysa sipariş durur, bildirim kaybolur.
- Şema `spring.jpa.hibernate.ddl-auto=update` ile güncellenir. Migration aracı yok.
- Nginx 80 portunda TLS sonlandırmaz.
- `JWT_SECRET`, veritabanı ve RabbitMQ parolaları Compose'ta `.env` değişkenidir. Bir secret yöneticisi bağlı değildir.
- Arayüz JWT'yi `localStorage` anahtarı `automarket.session` altında tutar. `httpOnly` çerez yoktur.
- CI imaj üretir ve push etmez. Ortama otomatik deploy job'u yazılmamıştır.
- Ana Compose Eureka arayüzünü ve RabbitMQ panelini yayınlar. Canlı makinede bu portların kısıtlanması ayrı bir operasyon kararıdır.
- `ADMIN` rolü jeton ve header olarak taşınır; ek yetki kuralı uygulanmaz.

<a id="iletisim"></a>

## İletişim

<!-- TODO: İletişim — ad, LinkedIn, e-posta -->

<!-- TODO: Ekran görüntüleri — vitrin, ilan ekleme, satın alma onayı, siparişlerim, Eureka paneli, RabbitMQ kuyruğu. docs/ altında bu dosyalar yok. -->
