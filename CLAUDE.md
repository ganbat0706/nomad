# REDLINE ecommerce — монорепо

Монголын streetwear брэнд **REDLINE** (слоган: Cross the line.) -ийн онлайн дэлгүүр.
**Бодит худалдаанд орох систем, demo биш.** Архитектур:
`docs/superpowers/specs/2026-12-09-ecommerce-platform-design.md`.
Брэндийн систем: `redline-web-brand-guide.md` ба
`docs/superpowers/specs/2026-12-11-redline-rebrand-design.md`.

## Бүтэц

```
ecommerce/
├── apps/web/        Next.js storefront (худалдан авагч) — REDLINE дизайн, mock өгөгдөлтэй → apps/web/AGENTS.md
├── apps/admin/      Next.js админ (ажилтан) — хараахан эхлээгүй
├── backend/         Go workspace (Fiber + GORM + Postgres, api-shop / api-admin) — хараахан эхлээгүй
├── packages/        OpenAPI-гаас үүсгэсэн TS api-client (хожим)
└── docs/
    ├── UI-BRIEF.md  storefront-ийн дизайн систем, токен, UI дүрэм — UI ажил бүрийн өмнө унш
    └── superpowers/specs/  архитектурын spec
```

Систем бүр тусдаа deploy хийгдэнэ, хоорондоо зөвхөн HTTP REST (`/api/v1`) ашиглана.
Backend-ийн ажилд `go-fiber-backend` skill-ийг (DLS back-core загвар) заавал ашигла.

## Бүх ажилд хамаарах дүрэм

1. **Хэл.** Хэрэглэгчид харагдах бүх UI текст — **англиар** (`lang="en"`). Кодын тайлбар, commit, тайлан — монголоор. Тайлбар (comment) нь *яагаад*-ыг бичнэ, *юу*-г биш.
2. **Эзэмшил.** Даалгаврын хүрээнд оногдсон файлаа л заса. Хуваалцсан файл (`lib/`, `components/ui/`, `product-card.tsx`, layout) өөрчлөх шаардлага гарвал эхлээд асуу.
3. **Багц.** `npm install` / `go get`-ийг өөрөө ажиллуулахгүй — тайландаа "X багц хэрэгтэй" гэж бич.
4. **Шалгалт.** Ажил дуусмагц `npx tsc --noEmit` (web) эсвэл `go build ./... && go vet ./...` (backend) цэвэр байх ёстой. Баталгаажуулаагүй зүйлийг "ажиллаж байна" гэж битгий хэл.
5. **Файлын хэмжээ.** Нэг файл 250 мөрөөс хэтэрвэл салга.
6. **Нууц.** `.env*`, түлхүүр, token-ийг хэзээ ч commit хийхгүй; кодонд hardcode хийхгүй.
7. **Git.** Хэрэглэгч хүсээгүй бол commit/push хийхгүй. Default branch дээр шууд бичихгүй.

## Хэрэглэгчид тайлагнах

Товч, монголоор: юу хийсэн, яаж шалгасан, ямар файл, юуг тодруулах хэрэгтэй.
Кодын хэсгийг зөвхөн шийдвэрлэх утгатай үед л оруул.
