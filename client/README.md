# QR Coder - React Client

QR kod yönetimi için React TypeScript frontend uygulaması.

## Özellikler

- 🔐 JWT tabanlı kimlik doğrulama
- 👥 Rol tabanlı erişim (Admin/User)
- 📱 QR kod oluşturma (Admin)
- 🔍 QR kod tarama (User)
- 🎨 Modern ve responsive tasarım
- ⚡ TypeScript ile tip güvenliği

## Kurulum

1. Bağımlılıkları yükleyin:
```bash
cd client
npm install
```

2. Backend sunucusunun çalıştığından emin olun (port 3000)

3. Geliştirme sunucusunu başlatın:
```bash
npm start
```

Uygulama `http://localhost:3001` adresinde açılacaktır.

## Sorun Giderme

Eğer TypeScript hataları alıyorsanız:

1. `node_modules` klasörünü silin
2. `npm install` komutunu tekrar çalıştırın
3. `npm start` ile projeyi başlatın

Bu işlem tip tanımlarını yeniden yükleyecektir.

## Kullanım

### Admin Paneli
- QR kod oluşturma
- Admin bilgilerini görüntüleme
- Sistem talimatları

### User Paneli
- QR kod tarama
- Kullanıcı bilgilerini görüntüleme
- QR kod sonuçlarını görüntüleme

## Varsayılan Admin Girişi
- **Email:** `admin@admin.com`
- **Şifre:** `admin123`

## Teknolojiler

- React 18
- TypeScript
- React Router DOM
- Axios
- Context API
- QRCode (QR kod oluşturma)
- HTML5 QR Code (Kamera tarama)
