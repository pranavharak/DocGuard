# DocGuard AI — Production Readiness & Deployment Guide

DocGuard AI is an enterprise-grade digital document tampering detection platform designed specifically for academic and educational credentials (marksheets, degree certificates, and academic transcripts).

---

## 1. System Architecture Overview

DocGuard AI operates as a three-tier microservice architecture:

```
┌────────────────────────────────────────────────────────┐
│                   Client Layer (SPA)                   │
│        React 19 + Vite + Tailwind CSS + GSAP           │
└──────────────────────────┬─────────────────────────────┘
                           │ HTTPS / WSS
                           ▼
┌────────────────────────────────────────────────────────┐
│                   API Gateway Layer                    │
│      Node.js + Express.js + Mongoose (Port 5000)       │
│  - JWT & Cookie Auth       - Helmet & CORS             │
│  - Rate Limiting           - Authenticated Streaming   │
│  - PDF Report Generation   - MongoDB User & Doc State  │
└──────────────┬──────────────────────────┬──────────────┘
               │                          │
        Internal HTTP                     │ Mongoose BSON
               ▼                          ▼
┌──────────────────────────────┐  ┌──────────────────────┐
│       AI Microservice        │  │   Database Layer     │
│  Python 3.10+ & FastAPI      │  │ MongoDB 6.0+ / Atlas │
│  (Port 8000)                 │  │ - Users & Roles      │
│  - DocuGuard-DualNet         │  │ - Document Meta      │
│  - FB-HPC Heatmaps           │  │ - Forensic Logs      │
│  - RapidOCR Font Analysis    │  └──────────────────────┘
└──────────────────────────────┘
```

---

## 2. Hardened Security Features Implemented

1. **Authentication & Session Security**:
   - Cryptographic password hashing using `bcrypt` (10 salt rounds).
   - JSON Web Tokens (JWT) signed with HMAC-SHA256 and 7-day expiration.
   - Dual session handling: `Authorization: Bearer <token>` and `httpOnly` secure cookies.
   - Cryptographically random 1-hour password reset tokens (`crypto.randomBytes(32)`).
   - Password complexity enforced (minimum 8 characters, password confirmation matching).

2. **Network & Header Hardening**:
   - `helmet` security middleware for secure HTTP headers (XSS filter, frameguard, HSTS, no-sniff).
   - Granular CORS policy with explicit origin verification and `credentials: true`.
   - Tiered rate limiting via `express-rate-limit`:
     - General API limiter: 300 requests per 15 minutes.
     - Auth routes (`/login`, `/register`, `/forgot-password`): 30 requests per 15 minutes.

3. **Secure File Upload & Storage**:
   - File type whitelisting (`image/png`, `image/jpeg`, `image/jpg`, `application/pdf`).
   - 30MB file size ceiling per upload.
   - Cryptographically randomized file names on disk (`crypto.randomBytes(16) + ext`) to prevent directory traversal and file overwrite vulnerabilities.
   - Authenticated document streaming endpoint `GET /dashboard/document/:id/file`:
     - Public static directory browsing disabled.
     - Strict multi-tenant user ownership validation before streaming.
     - Path traversal verification (`absPath.startsWith(uploadsDir)`).

4. **Database & Data Isolation**:
   - Strict multi-tenant scoping: every document query, upload, statistics aggregation, report download, and deletion is scoped strictly to `req.user.email`.
   - Cascading account deletion: deleting an account purges user record, document metadata, and unlinks all physical files from disk.

---

## 3. Environment Configuration

### Frontend (`.env` or environment variables)
```env
# URL of the Node.js Express backend
VITE_API_BASE_URL=https://api.docguard.ai
```
*(Leave empty or set to `http://localhost:5000` for local development)*

### Backend (`backend/.env`)
```env
# Server Port
PORT=5000
NODE_ENV=production

# MongoDB Connection String (Local or MongoDB Atlas)
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/docguard?retryWrites=true&w=majority

# Cryptographic JWT Secret (Generate with: openssl rand -base64 48)
JWT_SECRET=production_super_secret_jwt_key_here_change_in_production

# CORS Allowed Origin (Frontend URL)
CLIENT_URL=https://app.docguard.ai

# AI Microservice URL (FastAPI)
AI_SERVICE_URL=http://127.0.0.1:8000
USE_MOCK_AI=false

# Uploads Storage Path (Defaults to ./uploads)
UPLOADS_DIR=./uploads
```

---

## 4. Production Deployment Options

### A. Deploying the Frontend (React + Vite)
The frontend builds to static HTML/CSS/JS files:
```bash
npm install
npm run build
```
The output directory is `dist/`.

- **Vercel / Netlify**:
  - Build command: `npm run build`
  - Output directory: `dist`
  - Environment variable: `VITE_API_BASE_URL=https://your-api-domain.com`
- **Nginx (Self-Hosted VPS)**:
  ```nginx
  server {
      listen 80;
      server_name app.docguard.ai;
      return 301 https://$host$request_uri;
  }

  server {
      listen 443 ssl http2;
      server_name app.docguard.ai;

      ssl_certificate /etc/letsencrypt/live/app.docguard.ai/fullchain.pem;
      ssl_certificate_key /etc/letsencrypt/live/app.docguard.ai/privkey.pem;

      root /var/www/docguard/dist;
      index index.html;

      location / {
          try_files $uri $uri/ /index.html;
      }
  }
  ```

---

### B. Deploying the Backend API (Node.js + Express)

- **Process Management with PM2**:
  ```bash
  cd backend
  npm install --production
  pm2 start server.js --name "docguard-api" -i max
  pm2 save
  pm2 startup
  ```

- **Docker Containerization**:
  ```dockerfile
  FROM node:20-alpine
  WORKDIR /app
  COPY package*.json ./
  RUN npm ci --only=production
  COPY . .
  EXPOSE 5000
  CMD ["node", "server.js"]
  ```

---

### C. Deploying the Python AI Microservice (FastAPI + PyTorch)

- **Virtual Environment Setup**:
  ```bash
  cd python-ai
  python -m venv venv
  .\venv\Scripts\activate   # Windows
  # source venv/bin/activate  # Linux/macOS
  pip install -r requirements.txt
  ```

- **Running with Gunicorn / Uvicorn (Production)**:
  ```bash
  # Linux VPS with 4 workers
  gunicorn main:app --workers 2 --worker-class uvicorn.workers.UvicornWorker --bind 127.0.0.1:8000 --timeout 120
  ```

- **Systemd Service (`/etc/systemd/system/docguard-ai.service`)**:
  ```ini
  [Unit]
  Description=DocGuard AI FastAPI Microservice
  After=network.target

  [Service]
  User=ubuntu
  WorkingDirectory=/var/www/docguard/python-ai
  ExecStart=/var/www/docguard/python-ai/venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000 --workers 2
  Restart=always

  [Install]
  WantedBy=multi-user.target
  ```

---

## 5. Verification & Health Monitoring

1. **Verify Backend Health**:
   ```bash
   curl -I http://localhost:5000/api/dashboard/stats
   # Expected: HTTP 401 Unauthorized (Auth required)
   ```
2. **Verify Auth Security E2E Test Suite**:
   ```bash
   node backend/tests/test_auth_security_e2e.js
   # Expected: ALL 8 TEST PHASES PASS
   ```
3. **Verify Frontend Build**:
   ```bash
   npm run build
   # Expected: Built in ~2.4s without Rollup/Vite errors
   ```
