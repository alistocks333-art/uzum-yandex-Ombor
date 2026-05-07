# Backend Skeleton

Bu papka `Boss / Manager` uchun real backend boshlanishi.

## Nimalar bor

- `auth`: login
- `users`: boss va managerlar
- `stores`: do'konlar
- `user_store_access`: managerga biriktirilgan do'konlar
- `products`: har do'konning o'z mahsulotlari
- `transactions`: ta'minlash va vozvrat
- `monthly_cash`: faqat boss yozadigan kassa
- `monthly_archive`: eski oylar uchun qo'lda yoziladigan summa

## Lokal ishga tushirish

1. `backend/.env.example` dan `.env` qiling
2. `npm install`
3. `npm run db:init`
4. `npm run dev`

Bu kompyuterda `npm` global yo'q bo'lsa:

1. `.\init-local.ps1`
2. `.\start-local.ps1`

Default loginlar:

- `boss / 2026`
- `ildana / 1111`
- `feruza / 2222`

## Managerlar qayerdan kiradi

Deploy qilingandan keyin:

- `Boss` ham
- `Manager` ham

`bir xil link` orqali kiradi. Farqi faqat login va ruxsatda bo'ladi.

Misol:

- `https://uzum-ombor.onrender.com`

Manager shu linkka kiradi va o'z login/parolini yozadi.

## Render deploy

Repo rootida `render.yaml` tayyor.

Qadamlar:

1. Loyihani GitHub'ga yuklang
2. Render'da akkaunt oching
3. `New +` -> `Blueprint` bosing
4. GitHub repo'ni ulang
5. Render `render.yaml`ni o'zi o'qiydi
6. `Create resources` bosing
7. Deploy tugaganda sizga bitta public link beradi

Shu linkni managerlarga berasiz.

## Muhim cheklov

Hozir backend `SQLite` lokal faylda ishlayapti.

Render free web service'da lokal fayl doimiy saqlanmaydi. Demak:

- test uchun yaxshi
- lekin servis qayta ishga tushsa ma'lumot yo'qolishi mumkin

## Real ishlatish uchun keyingi to'g'ri qadam

Keyin backendni `Supabase Postgres` yoki boshqa remote database'ga o'tkazish kerak bo'ladi.

Shunda:

- ma'lumot yo'qolmaydi
- managerlar doim kiradi
- boss va manager alohida ishlaydi
