# Mini-do‘kon

Mahsulotlar katalogi qidiruv bilan beriladi. Foydalanuvchi mahsulotni savatga qo‘shadi, miqdorini o‘zgartiradi va savatning jami summasini ko‘radi.

- **Backend modellari:** `Product`, `CartItem` (+ `User` — kirish uchun)
- **O‘ziga xos imkoniyat:** qidiruv, savat va login (har kimning o‘z savati)
- **Mustaqil ish:** «Loyihalar va professionalizm», 11-mavzu

| Qism | Texnologiya | Papka |
|---|---|---|
| Ma’lumotlar bazasi | SQLite + Prisma 6 | `backend/prisma` |
| Backend (API) | Node.js, Express 5, bcrypt, jsonwebtoken, express-rate-limit | `backend` |
| Veb ilova | React 19 + Vite, React Router | `web` |
| Mobil ilova | React Native, Expo SDK 58 (Expo Router) — iPhone va Android | `mobile` |
| DB diagramma | DBML (dbdiagram.io) | `docs/db-diagram.dbml` |
| API sinovi | Postman collection | `backend/postman` |

---

## 1. Talablar

- **Node.js 22.13 yoki yangiroq** (22 LTS yoki 24). Tekshirish: `node -v`
- Telefon uchun: **Expo Go** ilovasi (iPhone — App Store, Android — Google Play) va **expo.dev** da bepul akkaunt
- Telefon va kompyuter **bitta Wi-Fi tarmog‘ida** bo‘lishi kerak

## 2. Backend’ni ishga tushirish

```bash
cd backend
npm install
npm run db:migrate     # SQLite bazasini (prisma/dev.db) va jadvallarni yaratadi
npm run db:seed        # 4 kategoriyada 12 ta mahsulot va sinov hisoblarini («demo» — user, «admin» — admin) qo‘shadi
npm run dev            # http://localhost:3000
```

`.env` fayli shart emas: baza manzili `prisma/schema.prisma` ichida (`file:./dev.db`), port standart 3000. Portni yoki CORS’ni o‘zgartirmoqchi bo‘lsangiz, `.env.example` dan nusxa oling (Windows: `copy .env.example .env`).

Tekshirish: brauzerda http://localhost:3000/health ochilsa `{"status":"ok"}` chiqadi.

**Kirish (login).** Ilovani ochganda avval kirish oynasi chiqadi. Seed ikkita sinov hisobini yaratadi:

| Rol | Login | Parol | Nima qila oladi |
|---|---|---|---|
| `user` | `demo` | `demo12345` | katalogni ko‘radi, o‘z savatini yuritadi |
| `admin` | `admin` | `admin12345` | yuqoridagilar + mahsulot qo‘shish, tahrirlash, o‘chirish |

Yangi foydalanuvchini «Ro‘yxatdan o‘tish» varag‘ida ochish mumkin (login — email, masalan `akbarali@gmail.com`; parol kamida 8 belgi). Ro‘yxatdan o‘tgan har kim `user` bo‘ladi; `admin` faqat seed orqali yaratiladi. Sozlamalar (`JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, `LOGIN_RATE_MAX`) `backend/.env.example` da tushuntirilgan; kerak bo‘lsa `.env` yarating.

Bazani ko‘rish: `npm run db:studio` (Prisma Studio).

## 3. Veb ilovani ishga tushirish

Backend ishlab turgan holda, **yangi terminalda**:

```bash
cd web
npm install
npm run dev            # http://localhost:5173
```

API manzili standart holatda `http://localhost:3000/api`. Boshqa manzil kerak bo‘lsa, `web/.env` fayliga `VITE_API_URL=...` yozing.

## 4. Mobil ilovani ishga tushirish (iPhone va Android, Expo Go)

Backend ishlab turgan holda, **yana bir yangi terminalda**:

```bash
cd mobile
npm install
npx expo login         # expo.dev akkauntingiz bilan kiring (iPhone uchun shart)
npx expo start
```

Terminalda QR kod chiqadi.

**iPhone:**
1. App Store’dan **Expo Go** ni o‘rnating (yoki yangilang). Loyiha **SDK 58** da, App Store’dagi Expo Go ham SDK 58 ni qo‘llaydi.
2. Expo Go ilovasida **o‘sha expo.dev akkaunti bilan** kiring. iPhone’dagi Expo Go terminal va ilovada bir xil akkaunt bo‘lishini talab qiladi.
3. iPhone’ning oddiy **Kamera** ilovasi bilan QR kodni skanerlang va chiqqan «Expo Go’da ochish» yozuvini bosing. Akkaunt bir xil bo‘lsa, loyiha Expo Go’ning bosh sahifasida ham ko‘rinadi.
4. iPhone **«Local Network» (mahalliy tarmoq)** ruxsatini so‘raydi — **Allow** ni bosing. Avval rad etilgan bo‘lsa: *Sozlamalar → Expo Go → Local Network* ni yoqing.

**Android:** Expo Go ilovasini oching va **Scan QR code** orqali skanerlang.

**API manzili avtomatik aniqlanadi:** ilova Expo dev-server turgan kompyuterning IP manzilini oladi (masalan `192.168.1.5:8081` → `http://192.168.1.5:3000/api`). Qo‘lda berish kerak bo‘lsa, `mobile/.env` fayl yarating:

```
EXPO_PUBLIC_API_URL=http://192.168.1.5:3000/api
```

(Kompyuter IP manzili: Windows’da `ipconfig` → «IPv4 Address».) `.env` ni o‘zgartirgandan keyin `npx expo start -c` bilan qayta ishga tushiring.

### Mobil ilova ulanmasa

| Belgi | Sabab va yechim |
|---|---|
| «Serverga ulanib bo‘lmadi (http://…:3000/api)» | Backend ishlayotganini tekshiring. Telefon brauzerida `http://<kompyuter-IP>:3000/health` ni oching — ochilmasa, telefon kompyuterga yetib bormayapti (keyingi qatorlar). |
| Windows’da telefon ulana olmaydi | Birinchi ishga tushirishda Windows Firewall so‘raganda **Node.js** ga *Private* tarmoqda ruxsat bering. Wi-Fi profili *Private* (Shaxsiy) bo‘lsin: *Sozlamalar → Tarmoq → Wi-Fi → tarmoq xususiyatlari*. |
| Universitet Wi-Fi’sida QR kod ochilmaydi | Ba’zi tarmoqlar qurilmalarni bir-biridan ajratib qo‘yadi. iPhone’da **Shaxsiy hotspot** ni yoqing va kompyuterni shu hotspot’ga ulang, keyin `npx expo start` ni qayta ishga tushiring. |
| «Project is incompatible with this version of Expo Go» | Expo Go’ni App Store / Google Play’dan yangilang (loyiha SDK 58 da). |
| Expo Go login so‘raydi | `npx expo login` va Expo Go ichida bir xil akkaunt bilan kiring. |

`npx expo start --tunnel` rejimini ishlatmang: unda telefon kompyuterdagi backend’ga (3000-port) ulana olmaydi.

---

## 5. Loyiha tuzilmasi

```
mini-dokon/
├─ docs/db-diagram.dbml          DB diagramma (dbdiagram.io ga joylang)
├─ backend/
│  ├─ prisma/schema.prisma       Product, CartItem va User modellari
│  ├─ prisma/seed.js             namunaviy mahsulotlar
│  ├─ postman/                   Postman collection
│  └─ src/
│     ├─ server.js               serverni ishga tushirish (0.0.0.0:3000)
│     ├─ app.js                  Express: middleware, /health, /api
│     ├─ routes/                 marshrutlar (router)
│     ├─ controllers/            so‘rov → javob (controller)
│     ├─ services/               biznes mantiq va hisob-kitob (service)
│     ├─ middleware/             notFound, errorHandler, requireAuth (token), allow (rol), rateLimit
│     └─ utils/                  AppError, password (bcrypt), token (jsonwebtoken)
├─ web/src/
│  ├─ pages/                     Kirish, Katalog, Mahsulot, Forma, Savat, Statistika
│  ├─ components/                Chek (savat), mahsulot kartasi, stepper
│  ├─ AuthContext.jsx            kim kirgani (token localStorage'da)
│  ├─ CartContext.jsx            savat holati
│  └─ api.js                     backend bilan ishlash
└─ mobile/src/
   ├─ app/login.tsx              kirish va ro‘yxatdan o‘tish
   ├─ app/(tabs)/                Katalog, Savat, Qo‘shish, Statistika
   ├─ app/product/               mahsulot tafsiloti va tahrirlash
   ├─ components/                chek, mahsulot kartasi, forma
   └─ lib/                       api, kirish va savat holati, token saqlash, ranglar
```

Arxitektura kursdagi TaskFlow bilan bir xil: **router → controller → service**. Barcha hisob-kitoblar (qator summasi `quantity × price`, jami soni va jami summa, ombordagi qoldiqni tekshirish) **service qatlamida** — `backend/src/services/cart.service.js`.

## 6. Ma’lumotlar bazasi

**Product** — `id`, `name`, `description?`, `price` (so‘m, butun son), `category` (standart «Boshqa»), `imageUrl?` (masalan `/images/olma.jpg`), `unit` (`dona` yoki `kg`, standart `dona`), `stock` (omborda: dona yoki kg), `createdAt`, `updatedAt`

**User** — `id`, `username` (login: unikal, kichik harflarda, email shaklida, masalan `akbarali@gmail.com`; eski oddiy loginlar, masalan `demo`, kirishda ishlayveradi), `passwordHash` (parolning o‘zi saqlanmaydi, faqat bcrypt xeshi), `role` (`user` yoki `admin`, standart `user`), `createdAt`

**CartItem** — `id`, `userId`, `productId`, `quantity` (standart 1), `createdAt`, `updatedAt`. `(userId, productId)` jufti unikal: bir foydalanuvchining savatida mahsulot bitta qatorda turadi.

Bog‘lanishlar: `User 1 — 0..* CartItem`, `Product 1 — 0..* CartItem`. Mahsulot yoki foydalanuvchi o‘chirilsa, tegishli savat qatorlari ham o‘chadi (`onDelete: Cascade`).

Diagramma rasmini olish: https://dbdiagram.io/d sahifasiga `docs/db-diagram.dbml` matnini joylang va *Export → PNG* qiling.

## 7. API (15 ta endpoint)

Asosiy manzil: `http://localhost:3000/api`

| Metod | Yo‘l | Vazifasi |
|---|---|---|
| POST | `/auth/register` | Ro‘yxatdan o‘tish `{ username, password }` → `{ token, user }` |
| POST | `/auth/login` | Kirish `{ username, password }` → `{ token, user }` |
| GET | `/auth/me` | Joriy foydalanuvchi (token kerak) |
| GET | `/products?search=&category=` | Mahsulotlar ro‘yxati, **qidiruv** (nomi va tavsifi bo‘yicha) va kategoriya filtri |
| GET | `/products/:id` | Bitta mahsulot |
| POST | `/products` | Mahsulot qo‘shish (**admin**) |
| PUT | `/products/:id` | To‘liq yangilash (**admin**) |
| PATCH | `/products/:id` | Qisman yangilash (**admin**) |
| DELETE | `/products/:id` | O‘chirish (**admin**) |
| GET | `/cart` | Kirgan foydalanuvchining savati: qatorlar, `subtotal`, `totalQuantity`, `totalPrice` |
| POST | `/cart` | Savatga qo‘shish `{ productId, quantity }` (bor bo‘lsa miqdori qo‘shiladi) |
| PATCH | `/cart/:id` | Miqdorni o‘zgartirish `{ quantity }` |
| DELETE | `/cart/:id` | Savatdan bitta qatorni olib tashlash |
| DELETE | `/cart` | Savatni tozalash |
| GET | `/stats` | Statistika: mahsulotlar, tugaganlar, kategoriyalar, savat (token kerak) |

Qo‘shimcha: `GET /health` — server holati.

**Token.** Kirgandan keyin server token qaytaradi; undan keyingi so‘rovlarga `Authorization: Bearer <token>` sarlavhasi qo‘shiladi (veb va mobil ilova buni o‘zi qiladi; token standart 1 soat amal qiladi, `JWT_EXPIRES_IN` bilan o‘zgartiriladi). `/cart` va `/stats` tokensiz `401` qaytaradi. Mahsulotlar ro‘yxatini ko‘rish ochiq; qo‘shish/o‘zgartirish/o‘chirish faqat `admin` uchun: tokensiz `401`, oddiy foydalanuvchiga `403`. Boshqa foydalanuvchining savat qatoriga murojaat qilsangiz `404` qaytadi.

Xatolar `{ "error": "..." }` ko‘rinishida qaytadi: `400` (noto‘g‘ri ma’lumot, omborda yetarli emas, buzilgan JSON), `401` (tizimga kirilmagan, login yoki parol xato), `403` (rol yetarli emas), `404` (topilmadi), `409` (takroriy, masalan band login), `429` (kirishga juda ko‘p urinish), `500` (server xatosi — tafsiloti yashiriladi).

**Postman:** Postman → *Import* → `backend/postman/mini-dokon.postman_collection.json`. `baseUrl` o‘zgaruvchisi `http://localhost:3000`. «Mahsulot qo‘shish» va «Savatga qo‘shish» so‘rovlari yangi `id` ni o‘zgaruvchiga avtomatik yozadi, shuning uchun keyingi so‘rovlar shu yozuv bilan ishlaydi.

## 8. Figma uchun ekranlar

Veb (1440 px) va mobil (390 px) uchun alohida frame’lar:

1. **Katalog** — «Nima kerak?» qidiruv maydoni, kategoriya tugmalari, mahsulot kartalari
2. **Qidiruv natijasi** — topilgan so‘z belgilangan, «… bo‘yicha N ta mahsulot»
3. **Mahsulot tafsiloti** — rasm, narx, ombordagi soni, miqdor tanlash, «Savatga qo‘shish»
4. **Qo‘shish / tahrirlash formasi** — nomi, nimada sotilishi (dona yoki kg), narxi, ombordagi soni, kategoriya, rasm, tavsif
5. **Savat** — chek ko‘rinishida: qatorlar, +/−, «Olib tashlash», «Jami»
6. **Statistika** — 4 ta ko‘rsatkich va kategoriyalar jadvali

Ranglar: ko‘k `#1D4FC4`, matn `#17233A`, fon `#EEF2F6`, qizil `#B3203F`, yashil `#2C7445`, chek qog‘ozi `#FFFEF9`. Shriftlar: Golos Text (interfeys), Courier Prime (chek).

## 9. GitHub’ga yuklash

```bash
git init
git add .
git commit -m "Mini-do‘kon: backend, veb va mobil ilova"
git branch -M main
git remote add origin https://github.com/<login>/mini-dokon.git
git push -u origin main
```

`.gitignore` da `node_modules`, `.env` va `dev.db` bor, ular yuklanmaydi. `backend/prisma/migrations` papkasini (`npm run db:migrate` yaratadi) albatta yuklang.

## 10. Demo ssenariy (3–5 daqiqa)

1. Backend terminalini ko‘rsating: `npm run dev`, brauzerda `/health`. Kirish oynasida `demo` / `demo12345` bilan kiring, yoki «Ro‘yxatdan o‘tish» da yangi hisob oching; ikkinchi hisob bilan kirsangiz, savat bo‘sh bo‘ladi (har kimning o‘z savati). Oddiy foydalanuvchida «Mahsulot qo‘shish» menyusi ko‘rinmaydi.
2. **Veb:** katalog → qidiruvga «olma» yozing (natija darhol filtrlanadi, so‘z belgilanadi) → «Mevalar» kategoriyasi.
3. 2–3 mahsulotni savatga qo‘shing — o‘ngdagi chek va yuqoridagi savat tugmasi yangilanadi.
4. «Anor» tugagan — tugma o‘chiq. Ombordagi sondan ko‘p qo‘shib bo‘lmaydi: «+» tugmasi chegarada to‘xtaydi. API ham buni tekshiradi: Postman’da `quantity: 100` yuborsangiz `400` xato qaytadi.
5. **Savat:** +/− bilan miqdorni o‘zgartiring, jami summa qayta hisoblanadi; bitta qatorni olib tashlang.
6. **Mahsulot qo‘shish (faqat admin):** `admin` / `admin12345` bilan kiring, yangi mahsulot yarating → tahrirlang (narxini o‘zgartiring) → o‘chiring.
7. **Statistika** sahifasi.
8. **Telefon (Expo Go):** o‘sha katalog, qidiruv, savatga qo‘shish. Telefonda savatga qo‘shilgan mahsulot vebda sahifani yangilaganda ham ko‘rinadi, chunki API bitta.
9. **Postman:** bir-ikkita so‘rov (`GET /api/cart`, `POST /api/cart`) va kod tuzilmasi (router → controller → service).

## 11. Mahsulot rasmlari va o‘lchov birliklari

**Rasmlar.** 12 ta namunaviy mahsulotning rasmi `backend/public/images/` papkasida (`olma.jpg`, `banan.jpg`, `sut.jpg` …). Backend ularni `http://localhost:3000/images/olma.jpg` manzilida beradi, bazada esa `imageUrl` maydoniga `/images/olma.jpg` deb yoziladi. Veb va mobil ilova manzilni o‘zi to‘ldiradi. Bu rasmlar chizilgan illyustratsiyalar (manbalari `docs/rasm-manbalari/*.svg`). Haqiqiy rasm qo‘ymoqchi bo‘lsangiz, o‘sha nomdagi faylni almashtiring yoki mahsulotni tahrirlab, «Rasm havolasi»ga `https://...` manzil yozing. Rasmi yo‘q mahsulotda kategoriya belgisi ko‘rinadi.

**Birliklar.** Har mahsulotda `unit` bor: `dona` yoki `kg`. Olma, Banan va Anor kilogrammlab sotiladi, narxi 1 kg uchun. Qolganlari donalab. Birlik narx yonida (`so‘m / kg`), ombor qoldig‘ida («Omborda 50 kg»), savatda va chekda ko‘rinadi. Savat jami birlik bo‘yicha alohida hisoblanadi («3 dona, 2 kg»), chunki dona bilan kg ni qo‘shib bo‘lmaydi. Miqdor butun son: 1 kg, 2 kg, 3 kg …

**Eski bazani yangilash.** Agar bazani oldin yaratgan bo‘lsangiz: `backend` papkasida `npm run db:migrate`, keyin `npm run db:seed`.

## 12. Kirish (login) qanday ishlaydi

- **Ro‘yxatdan o‘tish / kirish:** `POST /api/auth/register` va `/api/auth/login`. Login email shaklida, kichik harfga o‘tkaziladi (`Ali@Gmail.com` va `ali@gmail.com` bir xil). Parol 8 dan 72 gacha belgi (bcrypt faqat dastlabki 72 baytni hisobga oladi). Eski oddiy loginlar (masalan `demo`) kirishda ishlayveradi.
- **Parol xavfsizligi:** bazada parol emas, bcrypt xeshi saqlanadi (12 raund, har parolga alohida tuz; `backend/src/utils/password.js`). Login yoki parol xato bo‘lsa, qaysi biri xatoligi aytilmaydi. Eski versiyadagi scrypt xeshli hisob kirganda xeshi o‘zi bcrypt'ga yangilanadi.
- **Token:** `jsonwebtoken` bilan HS256 imzolangan JWT (`backend/src/utils/token.js`). Payload'da faqat `sub` (foydalanuvchi id) va `role`, parol yoki login yo‘q. Muddati `JWT_EXPIRES_IN` (standart 1 soat; ma’ruzadagi 5–15 daqiqa uchun `15m` yozing, shunda ilova muddat tugagach kirish oynasiga qaytaradi). Tekshirishda `algorithms: ['HS256']` aniq beriladi. Kalit `JWT_SECRET` (kamida 32 belgi, productionda shart; `.env` repoga yuklanmaydi). Veb ilovada `localStorage`da, telefonda xavfsiz xotirada (`expo-secure-store`, iOS Keychain) saqlanadi.
- **Himoya:** `requireAuth` tokenni tekshiradi va foydalanuvchini (rolini ham) bazadan oladi. Savat va statistika shu foydalanuvchiniki bo‘ladi (`WHERE userId`), shuning uchun boshqa odamning savatini ko‘rib ham, o‘zgartirib ham bo‘lmaydi.
- **Rollar (RBAC):** `allow('admin')` middleware mahsulotni qo‘shish, o‘zgartirish va o‘chirishni faqat `admin` ga beradi (`403`). Rol har so‘rovda bazadan olinadi. Veb va mobilda bu tugmalar oddiy foydalanuvchiga ko‘rsatilmaydi, lekin asosiy himoya serverda.
- **Rate limit:** kirishda bir IP dan 15 daqiqada 10 ta xato urinishdan keyin `429` (`LOGIN_RATE_MAX`); ro‘yxatdan o‘tish soatiga 20 ta.
- **CORS:** faqat ro‘yxatdagi originlarga (`localhost:5173`, `localhost:8081`; `CORS_ORIGIN` bilan o‘zgartiriladi). Mobil ilova va Postman Origin yubormaydi, shuning uchun CORS ularga ta’sir qilmaydi.
- **Klient:** token yaroqsiz bo‘lsa (`401`), ilova o‘zi kirish oynasiga qaytaradi. Sarlavhada kim kirgani va «Chiqish» tugmasi turadi.

**Eski bazani yangilash (login va rollar qo‘shilgandan keyin).** `backend` papkasida `npm install` (yangi paketlar: `bcrypt`, `jsonwebtoken`, `express-rate-limit`), `npm run db:migrate`, keyin `npm run db:seed`. Mobil ilovada `expo-secure-store` bor: `cd mobile`, `npm install`.

## 13. CI/CD (GitHub Actions)

Har `push` va Pull Request'da (`main`, `dev`) GitHub Actions kodni avtomatik tekshiradi. Faqat o‘zgargan qism workflow'i ishga tushadi (`paths` filtri).

| Workflow | Fayl | Bosqichlar |
|---|---|---|
| Backend CI | `.github/workflows/backend.yml` | `npm ci` → ESLint → baza (migrate + seed) → Jest testlari |
| Frontend CI | `.github/workflows/frontend.yml` | `npm ci` → oxlint → Vitest testlari → `vite build` (`dist/` artifact sifatida saqlanadi) |
| Mobile CI | `.github/workflows/mobile.yml` | `npm ci` → ESLint → TypeScript (`tsc`) → Android JS bundle; qo‘lda ishga tushirilsa — EAS Build (APK) |
| Deploy (CD) | `.github/workflows/deploy.yml` | `main`'da Backend/Frontend CI muvaffaqiyatli bo‘lsa — SSH orqali VPS'ga deploy |

**Mahalliy tekshirish** (CI bilan bir xil buyruqlar):

```bash
cd backend && npm run lint && npm test     # 14 ta test (baza seed qilingan bo‘lishi kerak)
cd web && npm run lint && npm test && npm run build
cd mobile && npm run lint && npm run typecheck
```

Backend testlari (`backend/tests/`): `utils.test.js` — parol xeshi va JWT; `api.test.js` — `/health`, 404, mahsulotlar va qidiruv, 401/403, ro‘yxatdan o‘tish, savatga qo‘shish va jami summa. API testi o‘zi uchun vaqtinchalik foydalanuvchi ochadi va oxirida o‘chiradi, bazadagi boshqa ma’lumotga tegmaydi.

**Mobil APK (EAS Build).** GitHub → *Actions → Mobile CI → Run workflow*. Buning uchun *Settings → Secrets and variables → Actions* da `EXPO_TOKEN` secret'i bo‘lishi kerak (expo.dev → *Account settings → Access tokens*). Tayyor APK havolasi expo.dev dagi loyiha sahifasida chiqadi. APK ichidagi standart API manzili `mobile/eas.json` → `EXPO_PUBLIC_API_URL`. Kompyuter IP si o‘zgarsa, APK ni qayta yig‘ish shart emas: kirish ekranida «Server: … · O‘zgartirish» ni bosib, yangi IP ni yozing.

**VPS'ga deploy.** Deploy o‘chiq turadi va repo *Variables* bo‘limida `DEPLOY_ENABLED = true` qo‘yilganda yoqiladi. Kerakli *Secrets*:

| Secret | Ma’nosi |
|---|---|
| `SSH_HOST` | VPS IP manzili |
| `SSH_USER` | server foydalanuvchisi |
| `SSH_PRIVATE_KEY` | SSH private key (ochiq kaliti serverdagi `~/.ssh/authorized_keys` da) |
| `SSH_KNOWN_HOSTS` | `ssh-keyscan <SSH_HOST>` natijasi — host key tekshiriladi, `StrictHostKeyChecking=no` ishlatilmaydi |
| `DEPLOY_PATH` | serverdagi loyiha papkasi, masalan `/var/www/mini-dokon` |

Serverda bir martalik tayyorgarlik (Ubuntu): Node.js 22, `git`, `pm2` (`npm i -g pm2`) va Nginx o‘rnatiladi. Keyin repo `DEPLOY_PATH` ga `git clone` qilinadi, `backend/.env` yaratiladi (`NODE_ENV=production`, kamida 32 belgili `JWT_SECRET`, `CORS_ORIGIN=https://sizning-domen.uz`) va `web/.env` ga `VITE_API_URL=https://api.sizning-domen.uz/api` yoziladi. Nginx `web/dist` ni sayt sifatida beradi, `api.` subdomenini esa `localhost:3000` ga proxy qiladi. Har deployda server `git reset` → `npm ci` → `prisma migrate deploy` → `pm2 restart` → yangi `vite build` (vaqtinchalik papkada yig‘ilib, muvaffaqiyatli bo‘lsa `dist/` bilan almashtiriladi) bajaradi.

**Xavfsizlik:** `.env`, `dev.db`, SSH kalitlari va tokenlar repoga yuklanmaydi (`.gitignore`), hammasi GitHub Secrets'da saqlanadi. Deploy faqat `main` branch'dagi `push`'dan boshlanadi.
