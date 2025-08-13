# QR Coder - Express + TypeScript Backend

QR kod yönetimi için Express + TypeScript + PostgreSQL backend uygulaması.

## Özellikler

- 🔐 JWT tabanlı kimlik doğrulama
- 👥 Kullanıcı rolleri (user/admin)
- 📱 QR kod oluşturma ve tarama
- 🗄️ PostgreSQL veritabanı (Prisma ORM)
- ✅ Input validation (Zod)

## Kurulum

1. Bağımlılıkları yükleyin:
```bash
npm install
```

2. Environment dosyasını oluşturun:
```bash
cp env.example .env
```

3. `.env` dosyasını düzenleyin:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/qr_coder_db"
JWT_SECRET="your-super-secret-jwt-key-here"
PORT=3000
```

4. Veritabanını hazırlayın:
```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

## Kullanım

Geliştirme sunucusu:
```bash
npm run dev
```

Production build:
```bash
npm run build
npm start
```

## API Endpoints

### Auth
- `POST /api/auth/register` - Kullanıcı kaydı
- `POST /api/auth/login` - Giriş yapma

### QR Code
- `POST /api/qrcode/create` - QR kod oluşturma (admin only)
- `POST /api/qrcode/scanOrAddQR` - QR kod tarama

## Varsayılan Admin
- Email: `admin@admin.com`
- Şifre: `admin123`

