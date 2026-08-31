# 가계부 (Household Budget) App

수입/지출을 기록하고 카테고리별·월별 통계를 볼 수 있는 가계부 웹 애플리케이션입니다.

## 구조

- `server/` — Express + TypeScript + Prisma(SQLite) 백엔드 API
- `client/` — React + Vite + TypeScript 프론트엔드

## 개발 실행

### 백엔드

```bash
cd server
npm install
npx prisma migrate dev
npm run dev
```

### 프론트엔드

```bash
cd client
npm install
npm run dev
```
