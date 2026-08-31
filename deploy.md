# Deploy SIDASI — Panduan Produksi

Panduan deploy **SIDASI (Sistem Informasi Data Siswa)** untuk produksi di:

- [Debian 13 (Trixie)](#debian-13-trixie)
- [Windows](#windows)

## Persyaratan Umum

| Kebutuhan  | Versi / Spesifikasi                       |
| ---------- | ----------------------------------------- |
| Node.js    | 20+                                       |
| PostgreSQL | 14+                                       |
| Repo       | `https://github.com/wahyu83/sidasi`       |
| Port       | Aplikasi berjalan di port `3000`          |

> **PENTING:** Jangan pernah menjalankan `npx prisma db seed` di server
> produksi — script seed **menghapus semua data lama** (`deleteMany`) lalu
> mengisi data contoh. Gunakan `npx prisma migrate deploy` saja.

---

## Debian 13 (Trixie)

### 1. Install Node.js 20+

```bash
# Debian 13 sudah menyediakan Node.js 20 via apt
apt update
apt install -y nodejs npm
node -v   # pastikan v20.x
```

Jika butuh versi lebih baru, gunakan NodeSource:

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs
```

### 2. Install & jalankan PostgreSQL

```bash
apt install -y postgresql postgresql-client
systemctl enable --now postgresql
```

### 3. Buat user & database

```bash
sudo -u postgres psql
```

Di dalam prompt `psql`:

```sql
CREATE ROLE sidasi WITH LOGIN PASSWORD 'GANTI_DENGAN_PASSWORD_KUAT';
CREATE DATABASE sidasi OWNER sidasi;
\q
```

### 4. Clone aplikasi

```bash
adduser --system --group sidasi
cd /opt
git clone https://github.com/wahyu83/sidasi
chown -R sidasi:nogroup /opt/sidasi
```

### 5. Install dependencies

```bash
cd /opt/sidasi
sudo -u sidasi npm ci
```

### 6. Konfigurasi `.env`

```bash
sudo -u sidasi bash -c 'cat > /opt/sidasi/.env <<EOF
DATABASE_URL="postgresql://sidasi:GANTI_DENGAN_PASSWORD_KUAT@localhost:5432/sidasi?schema=public"
EOF'
chmod 600 /opt/sidasi/.env
```

### 7. Migrasi & build

```bash
cd /opt/sidasi
sudo -u sidasi npx prisma migrate deploy
sudo -u sidasi npm run build
```

### 8. Jalankan sebagai service systemd

Buat file `/etc/systemd/system/sidasi.service`:

```ini
[Unit]
Description=SIDASI - Sistem Informasi Data Siswa
After=network.target postgresql.service

[Service]
Type=simple
User=sidasi
WorkingDirectory=/opt/sidasi
Environment=NODE_ENV=production
EnvironmentFile=/opt/sidasi/.env
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Aktifkan & jalankan:

```bash
systemctl daemon-reload
systemctl enable --now sidasi
systemctl status sidasi   # cek status
```

Log bisa dilihat dengan `journalctl -u sidasi -f`.

### 9. Reverse proxy Nginx + SSL

Install Nginx:

```bash
apt install -y nginx
```

Buat `/etc/nginx/sites-available/sidasi`:

```nginx
server {
    listen 80;
    server_name sidasi.example.com;   # ganti dengan domain Anda

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        client_max_body_size 5m;      # penting: foto upload + CSV
    }
}
```

Aktifkan site & tambahkan SSL:

```bash
ln -s /etc/nginx/sites-available/sidasi /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

apt install -y certbot python3-certbot-nginx
certbot --nginx -d sidasi.example.com   # SSL Let's Encrypt otomatis
```

### 10. Direktori upload

Folder `public/uploads` dibuat otomatis saat upload pertama. Pastikan
service user bisa menulis:

```bash
mkdir -p /opt/sidasi/public/uploads
chown -R sidasi:nogroup /opt/sidasi/public/uploads
```

Jika upload gagal dengan kode 413, perbesar `client_max_body_size` di Nginx.

### 11. Firewall

```bash
ufw allow OpenSSH
ufw allow "Nginx Full"
ufw enable
```

### 12. Backup database (rutin)

```bash
# cron harian: 0 2 * * * pg_dump -U sidasi sidasi | gzip > /backup/sidasi-$(date +\%F).sql.gz
mkdir -p /backup
pg_dump -U sidasi sidasi | gzip > /backup/sidasi-$(date +%F).sql.gz
```

---

## Windows

### 1. Install Node.js 20+

1. Download installer LTS dari <https://nodejs.org> (versi 20.x+).
2. Jalankan installer, pastikan opsi **"Add to PATH"** dicentang.
3. Verifikasi di PowerShell/CMD:

```powershell
node -v
npm -v
```

### 2. Install PostgreSQL

1. Download installer dari <https://www.postgresql.org/download/windows/>.
2. Jalankan installer EDB, catat **password superuser `postgres`**.
3. Default port `5432` dan service `postgresql-x64-17` berjalan otomatis.

### 3. Buat user & database

```powershell
psql -U postgres -c "CREATE ROLE sidasi WITH LOGIN PASSWORD 'GANTI_DENGAN_PASSWORD_KUAT';"
psql -U postgres -c "CREATE DATABASE sidasi OWNER sidasi;"
```

### 4. Clone aplikasi

```powershell
git clone https://github.com/wahyu83/sidasi
cd sidasi
npm ci
```

### 5. Konfigurasi `.env`

```powershell
copy .env.example .env
notepad .env
```

Isi `DATABASE_URL`:

```
DATABASE_URL="postgresql://sidasi:GANTI_DENGAN_PASSWORD_KUAT@localhost:5432/sidasi?schema=public"
```

### 6. Migrasi & build

```powershell
npx prisma migrate deploy
npm run build
```

### 7. Jalankan produksi

```powershell
npm start
```

Buka <http://localhost:3000>.

> Untuk menjalankan tanpa jendela terminal, gunakan opsi service di bawah.

### 8. Opsi A — Jalankan sebagai service dengan NSSM

Download NSSM dari <https://nssm.cc> (mis. ke `C:\nssm\nssm.exe`):

```powershell
C:\nssm\nssm.exe install sidasi "C:\Program Files\nodejs\npm.cmd" "start"
C:\nssm\nssm.exe set sidasi AppDirectory C:\path\to\sidasi
C:\nssm\nssm.exe set sidasi AppEnvironmentExtra NODE_ENV=production
C:\nssm\nssm.exe set sidasi AppStdout C:\path\to\sidasi\logs\out.log
C:\nssm\nssm.exe set sidasi AppStderr C:\path\to\sidasi\logs\err.log
C:\nssm\nssm.exe start sidasi
```

Buat dulu folder `logs` jika belum ada. Service akan berjalan otomatis
saat Windows boot.

### 9. Opsi B — Jalankan dengan PM2

```powershell
npm i -g pm2
pm2 start npm --name sidasi -- start
pm2 save
pm2 startup    # ikuti instruksi yang tampil agar auto-start saat boot
```

Log: `pm2 logs sidasi`.

### 10. Firewall (opsional)

Jika ingin diakses komputer lain:

```powershell
netsh advfirewall firewall add rule name="SIDASI" dir=in action=allow protocol=TCP localport=3000
```

### 11. Backup database

```powershell
pg_dump -U sidasi sidasi > sidasi-backup.sql
```

Tambahkan ke **Task Scheduler** untuk backup rutin.

---

## Update Aplikasi

Ketika ada pembaharuan (commit baru) di repository, ikuti langkah berikut.

### Debian 13 — One-liner

Satu perintah untuk update lengkap (pull → install → migrate → build →
restart), dengan backup otomatis sebelum mulai:

```bash
cd /opt/sidasi && sudo -u sidasi bash -c 'git pull && pg_dump -U sidasi sidasi | gzip > /backup/pre-update-$(date +%F_%H%M).sql.gz && npm ci && npx prisma migrate deploy && npm run build' && sudo systemctl restart sidasi
```

Penjelasan per bagian:

| Bagian                                   | Fungsi                                        |
| ---------------------------------------- | --------------------------------------------- |
| `git pull`                               | Ambil kode terbaru dari GitHub                |
| `pg_dump ... gzip > /backup/pre-update`  | Backup DB sebelum update (rollback aman)      |
| `npm ci`                                 | Install dependency sesuai lockfile            |
| `npx prisma migrate deploy`              | Terapkan migrasi DB baru (jika ada)           |
| `npm run build`                          | Build produksi                                |
| `systemctl restart sidasi`               | Muat versi baru                               |

> `pg_dump` membutuhkan password database — gunakan variabel `PGPASSWORD`
> bila perlu: `sudo -u sidasi bash -c 'export PGPASSWORD=...; git pull && ...'`.
> Alternatif: simpan `~/.pgpass` dengan format
> `localhost:5432:sidasi:sidasi:PASSWORD` lalu `chmod 600 ~/.pgpass`.

### Debian 13 — Langkah demi langkah

```bash
cd /opt/sidasi

# 1. Backup dulu (disarankan)
pg_dump -U sidasi sidasi | gzip > /backup/pre-update-$(date +%F_%H%M).sql.gz

# 2. Ambil kode terbaru
sudo -u sidasi git pull

# 3. Install dependency yang berubah
sudo -u sidasi npm ci

# 4. Terapkan migrasi database (jika ada file migrasi baru)
sudo -u sidasi npx prisma migrate deploy

# 5. Build ulang
sudo -u sidasi npm run build

# 6. Restart service
sudo systemctl restart sidasi

# 7. Verifikasi
systemctl status sidasi
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000   # harus 200
```

### Windows

```powershell
cd C:\path\to\sidasi

# 1. Backup
pg_dump -U sidasi sidasi > pre-update-backup.sql

# 2. Ambil kode terbaru
git pull

# 3. Install dependency
npm ci

# 4. Migrasi database (jika ada)
npx prisma migrate deploy

# 5. Build
npm run build

# 6. Restart service
#    NSSM:  C:\nssm\nssm.exe restart sidasi
#    PM2:   pm2 restart sidasi
#    manual (lokal): tekan Ctrl+C lalu npm start
```

### Rollback jika terjadi masalah

1. **Kembalikan kode ke versi sebelumnya:**

   ```bash
   # Debian
   cd /opt/sidasi && sudo -u sidasi git log --oneline -5   # lihat commit
   sudo -u sidasi git checkout <COMMIT_HASH>
   sudo -u sidasi npm ci && sudo -u sidasi npm run build
   sudo systemctl restart sidasi

   # Windows
   git log --oneline -5
   git checkout <COMMIT_HASH>
   npm ci && npm run build
   # restart service (NSSM / PM2 / manual)
   ```

2. **Pulihkan database dari backup** (hanya jika migrasi baru bermasalah):

   ```bash
   # Debian — restore ke file backup
   gunzip -c /backup/pre-update-XXXX.sql.gz | psql -U sidasi sidasi

   # Windows
   psql -U sidasi sidasi < pre-update-backup.sql
   ```

---

## Catatan Keamanan & Produksi

1. **Ganti semua password default** pada `DATABASE_URL`.
2. **Jangan jalankan `prisma db seed` di produksi** — ia menghapus data.
3. Gunakan **`prisma migrate deploy`**, bukan `migrate dev`.
4. Autentikasi/login **belum termasuk** dalam aplikasi (sesuai PRD) — jika
   di-deploy ke publik, pasang layer auth di depan (mis. reverse proxy auth,
   atau tambahkan fitur login).
5. Backup database secara rutin dan uji pemulihannya.
6. Untuk update aplikasi, lihat bagian **[Update Aplikasi](#update-aplikasi)**.
