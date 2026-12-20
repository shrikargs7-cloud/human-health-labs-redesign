# VPS Production Deployment Guide (Hostinger / DigitalOcean / Vultr)

This guide deploys **Human Health Labs** (Frontend + Real-Time Backend + SQLite Database + `/admin` Operations Portal) inside one Docker container behind Nginx + HTTPS on Ubuntu 24.04.

---

## Option A: Deploy via Coolify (Multi-Website Friendly)

1. Install Coolify on your VPS (`curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash`).
2. Add a new **Resource → Git Repository** pointing to your repo (`human-health-labs-redesign`).
3. Set Build Pack to **Dockerfile** and Port to **4000**.
4. Add **Persistent Volumes**:
   - `/app/server/data` (stores `hhl.db` SQLite database safely across redeploys)
   - `/app/server/uploads` (stores private prescription & PDF report uploads)
5. Add Environment Variables (`JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CORS_ORIGIN`).
6. Assign your domain (`humanhealthlabs.in`) — Coolify provisions HTTPS automatically.

---

## Option B: Deploy with Docker Compose + Nginx on Ubuntu 24.04

```bash
# 1. Clone repo on your VPS
git clone https://github.com/shrikargs7-cloud/human-health-labs-redesign.git
cd human-health-labs-redesign

# 2. Configure production secrets
cp .env.example .env
nano .env   # Set strong JWT_SECRET and ADMIN_PASSWORD

# 3. Build & start persistent container
docker compose up -d --build

# 4. Configure Nginx + Free SSL
sudo cp nginx.conf /etc/nginx/sites-available/humanhealthlabs.in
sudo ln -s /etc/nginx/sites-available/humanhealthlabs.in /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d humanhealthlabs.in -d www.humanhealthlabs.in
```

---

## Accessing the Live Admin Portal

- Visit `https://yourdomain.com/admin`
- Sign in with your configured `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
- Incoming bookings, prescription uploads, callback requests, and corporate camp inquiries appear in **real time** via Server-Sent Events (SSE).
- Updating a booking status or uploading a signed PDF report immediately updates the patient's **Track Report** view in real time.

## Automated Backups (Recommended)

Back up `/var/lib/docker/volumes/.../_data/hhl.db` nightly using `sqlite3 hhl.db ".backup '/backups/hhl-$(date +%F).db'"` or your VPS provider's automated snapshots.
