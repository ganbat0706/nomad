# NOMAD админ панель

Next.js 16 (App Router) + Tailwind v4. Ажилтны панель — UI текст монголоор.

## Ажиллуулах

```bash
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL-ээ тохируул
npm run dev                  # http://localhost:3000
```

## Backend-тэй холбогдох гэрээ

Бүх хариу HTTP 200-аар ирнэ, амжилтыг `responseCode === true`-ээр шалгана
(`src/lib/types.ts`). Токен хүчингүй үед л 401 ирнэ.

| Үйлдэл | Endpoint |
| --- | --- |
| Нэвтрэх | `POST /core/auth/login` |
| Миний мэдээлэл | `GET /core/auth/me` |
| Жагсаалт | `POST /core/<entity>/list` |
| Нэг мөр | `GET /core/<entity>/:id` |
| Үүсгэх | `POST /core/<entity>/` |
| Засах | `PUT /core/<entity>/:id` |
| Устгах | `DELETE /core/<entity>/:id` |

Токен нь httpOnly cookie-д хадгалагдана (localStorage ашиглахгүй). Браузер
талын хүсэлтүүд `/api/backend/*` прокси дамжина — прокси нь серверт cookie-оос
токен авч `Authorization: Bearer` толгой залгана.
