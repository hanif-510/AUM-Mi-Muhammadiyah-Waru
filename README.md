# Website SMP Muhammadiyah 2 Masaran

Tugas 2 mata kuliah Pemrograman Web berbasis Framework (TIF1336). Bukan website resmi SMP Muhammadiyah 2 Masaran.

## Anggota
| Nama | NIM | Kontribusi |
|---|---|---|
| Hanif | L200240048 | Backend, frontend, Docker |
| NAMA TEMAN | NIM TEMAN | ISI KONTRIBUSI |

## Teknologi
- Backend: Django, Django REST Framework, JWT (simplejwt), drf-spectacular
- Frontend: Vite + React, React Router
- Database: SQLite (pengembangan), PostgreSQL (Docker dan produksi)

## Menjalankan di laptop
Salin `.env.example` menjadi `.env` di folder `backend` dan `frontend`.

Backend:

    cd backend
    uv sync
    uv run python manage.py migrate
    uv run python manage.py seed_data
    uv run python manage.py createsuperuser
    uv run python manage.py runserver

Frontend (terminal lain):

    cd frontend
    npm install
    npm run dev

Website: http://localhost:3000, dokumentasi API: http://localhost:8000/api/docs/

## Menjalankan dengan Docker

    docker compose up --build
    docker compose exec api uv run python manage.py seed_data
    docker compose exec api uv run python manage.py createsuperuser

## Test

    cd backend
    uv run python manage.py test

## Penyimpanan token
Token JWT disimpan di `sessionStorage`, sehingga hilang saat tab ditutup. Risikonya, token bisa dicuri jika ada celah XSS. Saat access token kedaluwarsa, frontend memintanya lagi memakai refresh token. Jika refresh gagal, pengguna diarahkan ke `/masuk`.

## Sumber data
| Data | Sumber | Tanggal diambil |
|---|---|---|
| belum tersedia | | |

## Atribusi
Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0.