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

## Docker Compose로 실행

로컬에 Node를 설치하지 않고 Docker만으로 전체 스택(프론트+백엔드+DB)을 띄울 수 있습니다.

```bash
cp .env.example .env   # JWT_SECRET을 원하는 값으로 바꿔주세요
docker compose up --build -d
```

- 앱: http://localhost:8080
- API: http://localhost:4000
- DB 데이터는 `server_data` 도커 볼륨에 저장되어 컨테이너를 재시작해도 유지됩니다.

종료: `docker compose down` (데이터까지 삭제하려면 `docker compose down -v`)
