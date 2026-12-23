<div align="center">

  <!-- Animated Typing Header -->
  <a href="https://git.io/typing-svg">
    <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=700&size=32&duration=3000&pause=1000&color=3B82F6&center=true&vCenter=true&width=600&lines=Sung!Polling+%F0%9F%93%8A;Live+Polling+Anonim+Instan;Tanpa+Login.+Bebas+Distraksi." alt="Typing SVG" />
  </a>

  <p align="center">
    <strong>Aplikasi Live Polling Anonim Berbasis Web dengan Antarmuka Minimalis untuk Mendukung Pertukaran Pendapat secara Real-Time.</strong>
  </p>

  <!-- Tech Stack Badges -->
  <p align="center">
    <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
    <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
    <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  </p>

  <!-- Course & Status Badges -->
  <p align="center">
    <img src="https://img.shields.io/badge/Course-INF207_Komputasi_Berbasis_Web-blue?style=flat-square" alt="INF207" />
    <img src="https://img.shields.io/badge/Campus-Universitas_Pembangunan_Jaya-success?style=flat-square" alt="UPJ" />
    <img src="https://img.shields.io/badge/Status-Live_on_Vercel-brightgreen?style=flat-square" alt="Status" />
  </p>

  <p align="center">
    <a href="#live-demo">Live Demo</a> •
    <a href="#instalasi--menjalankan-lokal">Instalasi</a> •
    <a href="#fitur-utama">Fitur Utama</a> •
    <a href="#arsitektur-sistem">Arsitektur</a> •
    <a href="#kontrak-rest-api">API Docs</a> •
    <a href="#tim-pengembang">Tim</a>
  </p>

</div>

---

## Tentang Project

**Sung!Polling** hadir untuk memangkas hambatan platform polling konvensional yang sering mewajibkan registrasi akun, memiliki antarmuka penuh distraksi (*cluttered UI*), atau membatasi fitur dasar di balik *paywall*. 

Dirancang menggunakan arsitektur **Single Page Application (SPA)** dan **RESTful API**, siapa pun dapat membuat ruang polling dalam hitungan detik dan mengumpulkan suara audiens secara anonim, transparan, dan *real-time*.

> *"Buat polling dalam < 30 detik, bagikan kode 6 digit, dan pantau suara masuk secara langsung tanpa alur login."*

---

## Live Demo

**Sung!Polling** sudah di-deploy di Vercel dan dapat langsung digunakan tanpa perlu instalasi lokal:

- **URL Aplikasi:** [https://sungpolling-komweb-uas.vercel.app](https://sungpolling-komweb-uas.vercel.app)

> *Buat polling baru, bagikan kode akses 6 digit, atau kelola sesi melalui tautan rahasia langsung dari browser.*

---

## Instalasi & Menjalankan Lokal

### Prasyarat
- **Node.js** v18+
- **PostgreSQL** v14+ (lokal atau *cloud* seperti Neon / Supabase)

### 1. Clone Repository
```bash
git clone [https://github.com/USERNAME_KAMU/sung-polling.git](https://github.com/USERNAME_KAMU/sung-polling.git)
cd sung-polling
```

### 2. Setup Database PostgreSQL
Buat database baru (misal: `sung_polling`), lalu jalankan skema tabel:
```bash
psql -U postgres -d sung_polling -f server/schema.sql
```

### 3. Jalankan Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env   # Sesuaikan DATABASE_URL & CLIENT_ORIGIN
npm run dev
```

### 4. Jalankan Frontend (`frontend/`)
Buka terminal baru, lalu jalankan:
```bash
cd frontend
npm install
cp .env.example .env   # Sesuaikan VITE_API_BASE_URL=http://localhost:5000/api
npm run dev
```
Aplikasi dapat diakses melalui `http://localhost:5173`.

---

## Fitur Utama

- **Pembuatan Polling Instan:** Buat pertanyaan dan opsi jawaban tanpa registrasi atau login akun.
- **Dashboard Pengelola via Secret Token:** Kontrol penuh untuk membuka/menutup sesi voting dan memantau statistik melalui tautan rahasia unik.
- **Proteksi Double Voting Dua Lapis:** Kombinasi penanda `LocalStorage` di sisi browser dan `HttpOnly` *Anonymous Cookie* (`SHA-256` + *Unique Constraint* PostgreSQL) di sisi server tanpa menyimpan data pribadi.
- **Visualisasi Statistik Real-Time:** Grafik batang persentase dan jumlah suara terbarui otomatis setiap 2 detik tanpa perlu *refresh* halaman.
- **One-Click Copy & Kode Besar:** Tampilan kode akses 6 karakter berukuran besar yang ramah proyektor presentasi.
- **Distraction-Free & Responsive UI:** Tampilan bersih tanpa elemen mengganggu, optimal di layar mobile (`360px`) maupun desktop (`1366px`).

---

## Arsitektur Sistem

```text
┌──────────────────────────────────────────────┐
│               BROWSER / CLIENT               │
│  • React.js (SPA, Minimal UI, Responsive)    │
│  • State & LocalStorage (voted_<accessCode>) │
└──────────────────────┬───────────────────────┘
                       │  ▲
   HTTP/HTTPS Request  │  │ JSON Response &
   (JSON + voter_sid)  │  │ Real-Time Polling
                       ▼  │
┌──────────────────────────────────────────────┐
│                BACKEND SERVER                │
│  • Node.js & Express.js REST API             │
│  • Middleware: CORS, cookie-parser, Validator│
│  • Double Voting Verification Logic          │
└──────────────────────┬───────────────────────┘
                       │  ▲
   Parameterized SQL   │  │ Result Sets (Rows)
   ($1, $2) via pg     │  │
                       ▼  │
┌──────────────────────────────────────────────┐
│             DATABASE POSTGRESQL              │
│  • Tables: polls, options, votes             │
│  • FK CASCADE & UNIQUE(poll_id, session_hash)│
└──────────────────────────────────────────────┘
```

<details>
<summary><b>Klik untuk melihat Struktur Folder Project</b></summary>

```text
sung-polling/
├── frontend/                   # Frontend Application (React.js + Vite)
│   ├── src/
│   │   ├── components/         # Komponen UI (BarChart, CopyBox, OptionCard)
│   │   ├── hooks/              # Custom Hook (useRealTimePoll.js)
│   │   ├── pages/              # Halaman (Home, CreatePoll, VotePoll, ManagePoll, NotFound)
│   │   ├── services/           # API Client Wrapper (api.js)
│   │   ├── utils/              # Helper LocalStorage & Formatter
│   │   ├── App.jsx             # Konfigurasi Routing SPA
│   │   └── index.css           # Styling Minimalis & Responsif
│   └── package.json
├── server/                     # Backend API (Node.js + Express)
│   ├── src/
│   │   ├── config/             # Koneksi Pool PostgreSQL (db.js)
│   │   ├── controllers/        # Logika Bisnis (pollController, voteController)
│   │   ├── middlewares/        # Cookie Session, Validator, Error Handler
│   │   ├── routes/             # Definisi Endpoint (pollRoutes, manageRoutes)
│   │   └── app.js              # Express App Pipeline
│   ├── schema.sql              # DDL Skema Database PostgreSQL
│   ├── requests.http           # File Pengujian REST API
│   └── server.js               # Entry Point Server
└── README.md
```
</details>

---

## Kontrak REST API

| Method | Endpoint | Deskripsi | Status Sukses |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/polls` | Membuat polling baru & menghasilkan `access_code` + `secret_token` | `201` |
| `GET` | `/api/polls/:accessCode` | Mengambil detail pertanyaan, opsi, dan hasil suara terkini | `200` |
| `POST` | `/api/polls/:accessCode/vote` | Mengirimkan suara anonim (validasi sesi & status polling) | `201` |
| `GET` | `/api/manage/:secretToken` | Mengambil data lengkap polling untuk halaman pengelola | `200` |
| `PATCH` | `/api/manage/:secretToken/status` | Membuka atau menutup sesi voting (`{ "isOpen": boolean }`) | `200` |
| `GET` | `/api/health` | Mengecek status kesehatan server API dan koneksi PostgreSQL | `200` |

---

## Tim Pengembang

Project Semester Mata Kuliah **Komputasi Berbasis Web (INF207)** — Program Studi Informatika, Fakultas Teknologi dan Desain, **Universitas Pembangunan Jaya (2026)**.

| No | Nama Lengkap | NIM | Peran & Kontribusi Utama | GitHub |
| :-: | :--- | :---: | :--- | :---: |
| 1 | **Bayu Aji Dimas Prasetyo** | `2025071001` | Ketua Kelompok, Arsitektur DB PostgreSQL, Backend Express & Cookie Auth | [@bayu](https://github.com/elsupraFitz) |
| 2 | **Clive Richard** | `2025071036` | Frontend SPA React.js, Form Dinamis, LocalStorage & Grafik Real-Time | [@clive](https://github.com/Aochrom) |
| 3 | **Raihan Ali Kharisma Sukarno** | `2025071012` | Dashboard Pengelola, Responsive CSS, API/UI Testing & Deployment | [@raihan](https://github.com/RaihanAli70) |

---

<div align="center">
  <sub>Dibuat dengan ☕ oleh Kelompok <b>Sung!Polling</b> • Universitas Pembangunan Jaya • 2026</sub>
</div>