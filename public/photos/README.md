# Cara Mengganti Foto

## Langkah-langkah:

1. **Masukkan foto Anda ke folder ini** (`public/photos/`)
   
2. **Beri nama foto dengan format:**
   - `1.jpg` atau `1.png`
   - `2.jpg` atau `2.png`
   - `3.jpg` atau `3.png`
   - ... sampai foto ke-16

3. **Format yang didukung:**
   - JPG/JPEG
   - PNG
   - WebP
   - GIF

4. **Rekomendasi:**
   - Ukuran ideal: 300x300 px sampai 800x800 px
   - Format persegi lebih baik (akan di-crop bulat otomatis)
   - Ukuran file: maksimal 2MB per foto agar tidak lag

## Contoh struktur:
```
public/photos/
  ├── 1.jpg    ← Foto pertama
  ├── 2.jpg    ← Foto kedua
  ├── 3.png    ← Foto ketiga
  ├── 4.jpg
  ├── ...
  └── 16.jpg   ← Foto terakhir
```

## Tips:
- Minimal 4 foto, maksimal 16 foto
- Jika kurang dari 16, foto akan diulang otomatis
- Foto dengan wajah/objek di tengah lebih bagus karena akan di-crop bulat
