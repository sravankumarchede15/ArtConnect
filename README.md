# ArtConnect — Fullstack Setup Guide

## Project Structure
```
ArtConnect/
├── frontend/     → React + Vite (TypeScript)
├── backend/      → Node.js + Express + MongoDB
└── ml_model/     → Python Flask + your trained TFLite model
    ├── ai_art_detector.tflite  ✓ (your Kaggle trained model)
    ├── best_model.keras        ✓ (backup Keras model)
    ├── predict.py              ← Flask server
    └── requirements.txt
```

---

## Prerequisites
- Node.js v18+
- MongoDB installed locally OR MongoDB Atlas account (free)
- Python 3.9+

---

## Step 1 — Backend Setup

```bash
cd backend
npm install
```

Edit `.env` — update these before running:
```
MONGO_URI=mongodb://localhost:27017/artconnect
JWT_SECRET=your_own_secret_here
ADMIN_EMAIL=admin@artconnect.com
ADMIN_PASSWORD=YourStrongPassword@123
ADMIN_NAME=ArtConnect Admin
```

Start backend:
```bash
npm run dev
```
✓ Runs on http://localhost:5000

---

## Step 2 — Frontend Setup

```bash
cd frontend
npm install
npm run dev
```
✓ Runs on http://localhost:5173

Frontend `.env` (already configured):
```
VITE_API_URL=http://localhost:5000
VITE_ML_URL=http://localhost:5001
VITE_ADMIN_EMAIL=admin@artconnect.com
```

---

## Step 3 — ML Model Setup

Model files are already included in ml_model/ folder.

```bash
cd ml_model
pip install -r requirements.txt
python predict.py
```
✓ Runs on http://localhost:5001

The server auto-loads ai_art_detector.tflite (your Kaggle trained model).
Falls back to best_model.keras if TFLite fails.

---

## Run All Three Together

Open 3 terminals:

| Terminal | Folder    | Command           | Port |
|----------|-----------|-------------------|------|
| 1        | backend   | npm run dev       | 5000 |
| 2        | frontend  | npm run dev       | 5173 |
| 3        | ml_model  | python predict.py | 5001 |

Open browser: http://localhost:5173

---

## API Endpoints

### Auth
| Method | Endpoint                  | Description       |
|--------|---------------------------|-------------------|
| POST   | /api/auth/register        | Register user     |
| POST   | /api/auth/login           | User login        |
| POST   | /api/auth/admin/login     | Admin login       |
| GET    | /api/auth/me              | Get current user  |
| PUT    | /api/auth/change-password | Change password   |

### Artworks
| Method | Endpoint                    | Description       |
|--------|-----------------------------|-------------------|
| GET    | /api/artworks               | List artworks     |
| POST   | /api/artworks               | Upload artwork    |
| PUT    | /api/artworks/:id/like      | Like/unlike       |
| POST   | /api/artworks/:id/comment   | Add comment       |
| PUT    | /api/artworks/:id/verify    | Save AI result    |
| DELETE | /api/artworks/:id           | Delete artwork    |

### Courses / Products / Orders / Users
Full CRUD — see backend/routes/ folder.

### ML Server
| Method | Endpoint  | Description          |
|--------|-----------|----------------------|
| GET    | /health   | Check model status   |
| POST   | /predict  | Detect AI artwork    |

---

## Admin Credentials
Set in backend/.env:
- Email: ADMIN_EMAIL value
- Password: ADMIN_PASSWORD value
- Admin is redirected to /admin dashboard automatically

## User Roles
- **user** — browse, buy, enroll in courses, like/comment artworks
- **artist** — everything above + upload artworks, create courses, sell products
- **admin** — full access, manage all users and content
