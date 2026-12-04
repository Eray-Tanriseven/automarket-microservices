# AutoMarket arayüzü

Tarayıcı yalnızca sayfanın kendi origin'ine istek atar. Üretimde Nginx `/api` yollarını Docker ağındaki `api-gateway` servisine iletir. Geliştirmede Vite aynı yolu, aynı makinede 8080 portunda çalışan gateway'e proxy eder. Derlenmiş uygulamada sabit bir adres yoktur; `VITE_API_BASE_URL` boş bırakılır.

## Yığın

React, TypeScript (strict), Vite, Tailwind CSS, React Router, TanStack Query, React Hook Form ve Zod. Sürümler `package.json` içindedir. Node.js 26 LTS.

## Ekranlar

- `/` vitrin: arama, marka ve durum süzgeci, fiyata göre sıralama, satın alma onayı
- `/login` ve `/register`
- `/cars/new` ilan formu (giriş gerekir)
- `/orders` kullanıcının siparişleri (`GET /api/orders/my`)

## Yerel geliştirme

```bash
cd frontend
npm ci
npm run dev
```

Gateway'in aynı makinede 8080 portunda ayakta olması gerekir. Arayüz Vite'ın kendi portundan açılır.

## Docker

Kök dizinden:

```bash
docker compose up --build
```

Arayüz 80 portundan yayınlanır. API çağrıları aynı origin üzerinden `/api/...` olarak gider.

## Ekran görüntüleri

Vitrin, ilan formu ve satın alma onayının görüntüleri buraya eklenecek.
