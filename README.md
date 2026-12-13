# Genshin Impact 2D Pixel - Wish Simulator & Mondstadt

Game **Genshin Impact 2D Pixel** chạy thuần HTML/CSS/JavaScript (không cần build step), triển khai trực tiếp lên **Vercel** hoặc **GitHub Pages**.

## Cấu trúc dự án

```text
├── index.html          # Trang chính
├── vercel.json         # Cấu hình static hosting & cache headers cho Vercel
├── package.json        # Metadata dự án
├── .gitignore          # Bỏ qua file hệ thống / .vercel / node_modules
├── assets/             # Tệp ảnh đã có trong dự án
└── src/
    ├── css/
    │   └── styles.css  # Giao diện Pixel & Genshin HUD
    └── js/
        ├── data.js     # Banner, nhân vật, vũ khí, thánh di vật, nguyên liệu
        ├── pixelArt.js # Quái, biểu tượng và cảnh nền pixel
        ├── kakashi.js # Sprite bốn hướng và kỹ năng riêng của Kakashi
        ├── sprites.js  # Sprite, hoạt ảnh nhân vật và bộ nhớ đệm
        ├── audio.js    # Âm thanh 8-bit WebAudio
        ├── gacha.js    # Logic Wish, Pity 5★/4★, Cung Mệnh, Túi đồ
        ├── wishAnim.js # Hoạt ảnh banner & sao băng cầu nguyện
        ├── mondstadt.js # Địa hình và công trình của thành phố đảo 2.5D
        ├── worldMap.js # Di chuyển, tương tác, Bí Cảnh, boss và kỹ năng nhân vật
        └── app.js      # Điều khiển UI, Balo, Bảng Nhân Vật, Thiết Lập Đội (L)
```

## Tính năng chính

- **Cầu Nguyện (Wish Simulator)**: Tỉ lệ 5★/4★, Pity, Bảo Hiểm 50/50, Capturing Radiance, Định Chuẩn Thần Đúc.
- **Bản đồ 2.5D Thành Mondstadt** gồm chợ giữa đảo, khu cối xay bên kênh, nhà nguyện phía đông bắc và bến cảng phía đông. Cầu đá và cầu gỗ dẫn sang bờ nam, nơi có Bí Cảnh Vô Vọng Uyển ở phía tây và đấu trường Thủ Vệ Di Tích ở phía đông.
- **Kỹ năng nhân vật đầy đủ**: Hu Tao, Raiden Shogun, Furina, Nahida (Đánh thường, Trọng kích + Thanh Thể Lực, Kỹ năng E, Kỹ năng Nộ Q).
- **Raiden Shogun** dùng 32 khung hình từ bộ ảnh người dùng cung cấp trên bản đồ, cùng ảnh chính diện cho banner Ngự Ảnh Chiêu Hồn và đội hình. Hàng cuối được lật để làm dáng đi sang phải. Raiden có chuỗi đánh năm đòn, Lôi Nhãn hỗ trợ đồng đội, vòng Ước Nguyện và trạng thái rút kiếm Mộng Tưởng Nhất Tâm. [Hồ sơ Raiden trên HoYoWiki](https://wiki.hoyolab.com/pc/genshin/entry/3836) · [Hướng dẫn Raiden trên KQM](https://keqingmains.com/q/raiden-quickguide/)
- **Nahida** dùng 32 khung hình từ bộ ảnh người dùng cung cấp và ảnh chính diện độ phân giải gốc trên banner Thảo Mộc Khai Trí. Bấm E để gieo Hạt Giống Skandha quanh Nahida. Giữ E và quét chuột hoặc kéo nút E trên màn hình để chọn tối đa 8 mục tiêu bằng Akasha. Q dựng Đền Maya với hiệu ứng thay đổi theo nguyên tố trong đội. [Hồ sơ Nahida trên HoYoWiki](https://wiki.hoyolab.com/pc/genshin/entry/2850/) · [Hướng dẫn Nahida trên KQM](https://keqingmains.com/q/nahida-quickguide/)
- **Kakashi Hatake** là nhân vật hệ Lôi 5★ trong banner Lôi Thiết Làng Lá. Chơi bằng combo kunai, phi tiêu tốn thể lực, Lôi Thiết đánh dấu địch và Kamui tiêu dấu để tăng sát thương. Tạo hình dùng bộ ảnh bốn hướng do người dùng cung cấp. Lôi Thiết và Kamui tham khảo [hồ sơ Kakashi trên Naruto Official](https://naruto-official.com/en/news/01_1903) và [mục Lôi Thiết trên Naruto Wiki](https://narutowiki.org/jutsu/lightning-cutter).
- **Hệ thống RPG**: Thiết Lập Đội (`L`), Balo (`B`), Bảng Nhân Vật (`C`) với Cung Mệnh & cường hóa Thánh Di Vật +20.

## Tư liệu đồ họa pixel

Nhân vật và vũ khí dùng bộ ảnh gốc của dự án. Quái và cảnh nền mới được vẽ bằng Canvas. Bản đồ hiển thị theo lưới pixel, với chữ và thanh trạng thái được vẽ ở lớp riêng để dễ đọc.

- Kích thước sprite, góc nhìn và cách sắp xếp hướng chuyển động tham khảo [Liberated Pixel Cup Style Guide](https://lpc.opengameart.org/static/LPC-Style-Guide/build/styleguide.html).
- Cách làm vật thể dễ nhận trên bản đồ ô 16 px tham khảo [Tiny Dungeon của Kenney](https://kenney.nl/assets/tiny-dungeon).
- Cách nhóm sắc độ và tạo cụm pixel tham khảo [bảng màu DawnBringer 32](https://lospec.com/palette-list/dawnbringer-32) và [tư liệu Pixel Art Clusters](https://lospec.com/pixel-art-tutorials/tags/clusters) trên Lospec.

## Tư liệu thiết kế bản đồ

Bố cục thành phố đảo được thiết kế riêng cho game 2.5D này. Các công trình được vẽ bằng Canvas.

- Chủ đề gió và thành phố trên đảo giữa hồ dựa trên [giới thiệu Mondstadt của HoYoverse](https://genshin.hoyoverse.com/en/map?region=6).
- Kênh, phố lát đá và quảng trường lấy cảm hứng từ [Trung tâm lịch sử Brugge của UNESCO](https://whc.unesco.org/en/list/996). Cối xay lấy cảm hứng từ [Sint-Janshuismolen của Visit Bruges](https://www.visitbruges.be/en/things-to-do/culture-and-heritage/sint-janshuismolen-sint-janshuis-mill).
- Tường thành, tháp cổng và nhà khung gỗ tham khảo [tường thành Rothenburg ob der Tauber](https://www.rothenburg.de/en/entdecken/top-10/stadtmauer-und-tuerme) và [tài liệu kiến trúc của Bayern Tourismus](https://traveltrade.bayern/dam/jcr%3A738b98a8-e3a9-4aad-950c-30ad95a14e36/Factsheet_Rothenburg.pdf).

## Deploy lên Vercel

1. Đẩy mã nguồn lên GitHub.
2. Truy cập [vercel.com/new](https://vercel.com/new), chọn repository vừa tạo.
3. Framework Preset: **Other** (Static), Output Directory để mặc định (`.`), bấm **Deploy**.
