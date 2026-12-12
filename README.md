# Genshin Impact 2D Pixel - Wish Simulator & Mondstadt

Game **Genshin Impact 2D Pixel** chạy thuần HTML/CSS/JavaScript (không cần build step), triển khai trực tiếp lên **Vercel** hoặc **GitHub Pages**.

## Cấu trúc dự án

```text
├── index.html          # Trang chính
├── vercel.json         # Cấu hình static hosting & cache headers cho Vercel
├── package.json        # Metadata dự án
├── .gitignore          # Bỏ qua file hệ thống / .vercel / node_modules
├── assets/             # Icon 2D vũ khí chính thức
└── src/
    ├── css/
    │   └── styles.css  # Giao diện Pixel & Genshin HUD
    └── js/
        ├── data.js     # Banner, nhân vật, vũ khí, thánh di vật, nguyên liệu
        ├── sprites.js  # Pixel art sprite & loader icon 2D
        ├── audio.js    # Âm thanh 8-bit WebAudio
        ├── gacha.js    # Logic Wish, Pity 5★/4★, Cung Mệnh, Túi đồ
        ├── wishAnim.js # Hoạt ảnh banner & sao băng cầu nguyện
        ├── worldMap.js # Map 2.5D Mondstadt, Bí Cảnh, Boss & kỹ năng nhân vật
        └── app.js      # Điều khiển UI, Balo, Bảng Nhân Vật, Thiết Lập Đội (L)
```

## Tính năng chính

- **Cầu Nguyện (Wish Simulator)**: Tỉ lệ 5★/4★, Pity, Bảo Hiểm 50/50, Capturing Radiance, Định Chuẩn Thần Đúc.
- **Bản đồ 2.5D Thành Mondstadt**: Đại Thánh Đường Tây Phong, Tượng Phong Thần, Cối Xay Gió, Cầu Hồ Cider, Khu Phiêu Lưu, Boss Thủ Vệ Di Tích & Bí Cảnh Vô Vọng Uyển (3 ải + Boss Geovishap + Cổ Thụ Hóa Thạch).
- **Kỹ năng nhân vật đầy đủ**: Hu Tao, Raiden Shogun, Furina, Nahida (Đánh thường, Trọng kích + Thanh Thể Lực, Kỹ năng E, Kỹ năng Nộ Q).
- **Hệ thống RPG**: Thiết Lập Đội (`L`), Balo (`B`), Bảng Nhân Vật (`C`) với Cung Mệnh & cường hóa Thánh Di Vật +20.

## Deploy lên Vercel

1. Đẩy mã nguồn lên GitHub.
2. Truy cập [vercel.com/new](https://vercel.com/new), chọn repository vừa tạo.
3. Framework Preset: **Other** (Static), Output Directory để mặc định (`.`), bấm **Deploy**.
