# Fix Build Issues - TODO

## ✅ Step 1: Fix globals.css (Hapus `@apply badge`)
- [x] Ganti `@apply badge;` dengan inline styles di setiap `.badge-*` class

## ⬜ Step 2: Fix Prisma v7 (url -> datasourceUrl)
- [x] Hapus `url` dari schema.prisma datasource
- [x] Membuat `prisma.config.ts` di root
- [x] Update `prisma.ts` — pass `datasourceUrl` ke PrismaClient
- [x] Jalankan `npx prisma generate`

## ⬜ Step 3: Migrasi middleware.ts → proxy.ts (Next.js 16)
- [ ] Jalankan `npx @next/codemod@canary middleware-to-proxy .`

## ⬜ Step 4: Build
- [ ] Jalankan `npm run build`

