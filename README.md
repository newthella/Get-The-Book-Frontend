## Software Pendukung

- Node.js 26.7+

## Install Project

```bash
npm install
cp .env.example .env.local
```

## Koneksi ke Backend

Isi `.env.local` agar mengarah ke backend dengan `API_KEY` yang sama:

```env
API_PROXY_TARGET=http://localhost:3000
API_KEY=<samakan-dengan-API_KEY-backend>
```

## Run

```bash
npm run dev
```

Buka `http://localhost:5173/`.
