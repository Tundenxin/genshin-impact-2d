# Genshin Impact 2D Pixel - Wish Simulator & Mondstadt

Giao diện game **Genshin Impact 2D Pixel** dùng HTML, CSS và JavaScript. Máy chủ Node.js xử lý tài khoản, UID và Co-op.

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
        ├── broly.js   # Kỹ năng khí và hiệu ứng hóa Siêu Xayda
        ├── sukuna.js  # Chú thuật và lãnh địa Phục Ma Ngự Trù Tử
        ├── sasuke.js  # Kiếm thuật, Chidori và giáp Susanoo
        ├── emilia.js  # Phép băng, khiên và Kết Giới Băng Tiễn
        ├── emiliaAnimation.js # Động tác tay và vũ khí băng theo bốn hướng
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
- **Đa Vũ Trụ** gom toàn bộ nhân vật crossover 5★, hiện gồm Broly, Gojo, Kakashi, Naruto, Sukuna, Sasuke, Emilia và Frieren. Dùng Mối Duyên Vương Vấn với pity riêng tối đa 90 lượt. Chọn mục tiêu trong Định Chuẩn. Một lần nhận 5★ khác sẽ cộng 1 Điểm Định Mệnh, bảo đảm lượt 5★ tiếp theo. Đổi hoặc hủy mục tiêu sẽ xóa điểm. Có thể nhận Đôi Mắt Lục Nhãn từ cả banner vũ khí riêng và Thân Hình Thần Đúc.
- **Bản đồ 2.5D Thành Mondstadt** gồm chợ giữa đảo, khu cối xay bên kênh, nhà nguyện phía đông bắc và bến cảng phía đông. Cầu đá và cầu gỗ dẫn sang bờ nam, nơi có Bí Cảnh Vô Vọng Uyển ở phía tây và đấu trường Thủ Vệ Di Tích ở phía đông.
- Đi tiếp theo đường đất ở Bờ Nam để đến **Thung Lũng Gió Bạc**. Trại Bennett và đài quan sát nằm bên bờ tây. Hai cầu qua suối nối tới khu di tích phía đông, nơi có quái canh và rương báu.
- **Kỹ năng nhân vật đầy đủ**: Hu Tao, Raiden Shogun, Furina, Nahida (Đánh thường, Trọng kích + Thanh Thể Lực, Kỹ năng E, Kỹ năng Nộ Q).
- **Hồi chiêu 0 giây** áp dụng cho E và Q của mọi nhân vật. Bấm Q lần nữa để làm mới các dạng biến hình đang hoạt động.
- **Emilia** là nhân vật pháp khí hệ Băng 5★ với hoạt ảnh chiến đấu theo bốn hướng. J đổi tay phóng hai mảnh băng rồi kết chuỗi bằng một mũi băng lớn. K tốn 25 thể lực để triệu hồi và điều khiển búa băng lơ lửng nện về phía trước. E dựng khiên tinh thể 5 giây cho nhân vật đang đứng sân. Q dựng Kết Giới Băng Tiễn trong 4 giây, với bốn đợt băng bắn từ rìa vào trong. Khiên theo nhân vật đổi vào sân và kết giới giữ vị trí đã đặt. [Đội ngũ anime nói về các vũ khí băng](https://10th.re-zero-anime.jp/s/special/diary/qa/list?ima=4318) · [Tác giả nói về Ice Brand Arts](https://re-zero.com/news/2517/) · [Icicle Line trong bản dịch web novel](https://witchculttranslation.com/2020/01/16/arc-6-chapter-26-stick-swinger/)
- **Broly** dùng hai bộ sprite người dùng cung cấp. J nối đấm thẳng, đấm móc và nện tay. K tốn 25 thể lực để bước tới đấm mạnh vào mục tiêu. Ở dạng Siêu Xayda, K bọc Ki quanh vai, lao xa hơn và phát sóng xung kích khi va trúng địch. E đứng trụ bắn cầu khí xanh từ một tay, hoặc phóng tia Ki gây ba đợt sát thương khi biến hình. Q bùng khí xanh và duy trì Siêu Xayda Huyền Thoại trong 14 giây. [Thiết kế đòn đánh Broly trong Dragon Ball Legends](https://en.dragon-ball-official.com/news/01_971.html) · [Gigantic Press](https://dragon-ballwiki.com/wiki/gigantic-press/) · [Eraser Cannon](https://dragon-ballwiki.com/wiki/eraser-cannon/)
- **Ryomen Sukuna** dùng 32 khung hình từ bộ ảnh người dùng cung cấp. J đánh liên hoàn ba đòn, K dùng Bát tốn 25 thể lực, E phóng Giải xuyên qua nhiều địch. Q mở Phục Ma Ngự Trù Tử trong 6 giây và gây 6 đợt sát thương Hỏa trong vùng. Lãnh địa giữ nguyên vị trí khi đổi nhân vật. [Hồ sơ Sukuna trên trang anime chính thức](https://jujutsukaisen.jp/character/category4.php) · [Thuật thức Ngự Trù Tử trên Jujutsu Kaisen Wiki](https://jujutsu-kaisen.fandom.com/wiki/Shrine)
- **Sasuke Uchiha** dùng 32 khung Sasuke và 32 khung Susanoo từ hai ảnh người dùng cung cấp. Dạng thường đấm và đá bằng J, dùng Chidori lao tới bằng K và phun Hào Hỏa Cầu bằng E. Hào Hỏa Cầu thiêu đốt địch trong 4 giây. Q làm tối nhẹ cảnh khi giáp Susanoo thành hình và duy trì dạng giáp 12 giây. Susanoo đánh thường bằng kiếm, phóng Trảm Kích bằng K và giương cung bắn mũi tên nổ bằng E. [Chidori](https://naruto-official.com/en/news/01_1715) · [Hào Hỏa Cầu](https://naruto-official.com/en/anime/naruto1/list/01_354) · [Susanoo và Mũi Tên Indra](https://www.bandainamcoent.com/news/naruto-to-boruto-shinobi-striker-6th-anniversary)
- **Naruto Uzumaki** là nhân vật Phong 5★ trong banner Đa Vũ Trụ. J nối hai đòn đấm và hai đòn đá với hoạt ảnh riêng cho từng đòn. Ở dạng thường, E gọi hai Ảnh Phân Thân trong 8 giây với 70% chỉ số của Naruto. Hai phân thân bám đội hình, lao vào quái gần và quay lại sau giao tranh. K tụ Rasengan rồi lao tới. Q bật Tiên Nhân Lục Đạo trong 12 giây. Ở dạng Lục Đạo, E giữ Naruto đứng trụ để vươn tay chakra Cửu Vĩ, túm, làm choáng và kéo quái rồi tự lao tới đấm. K bắn Bom Vĩ Thú nổ khi va chạm. [Tay chakra Cửu Vĩ](https://naruto-official.com/en/news/01_2185) · [Rasengan](https://naruto-official.com/en/news/01_1802) · [Bom Vĩ Thú Lục Đạo](https://naruto-official.com/en/news/01_1825)
- **Hu Tao** dùng 32 khung hình từ bộ ảnh người dùng cung cấp cho bốn hướng và ảnh chính diện trên banner Xích Điệp U Minh. Điệp Dẫn Lai Sinh làm sáng mũi thương, trọng kích để lại vệt bướm lửa, Huyết Mai Hương có dấu hoa trên mục tiêu và An Thần Bí Pháp có sprite Boo Tao riêng. [Hồ sơ Hu Tao trên HoYoWiki](https://wiki.hoyolab.com/pc/genshin/entry/34/) · [Hướng dẫn Hu Tao trên KQM](https://keqingmains.com/hu-tao/)
- **Gojo Satoru** dùng 40 khung hình từ bộ ảnh người dùng cung cấp cho hai dạng bịt mắt và mở mắt. Cả hai có hoạt ảnh đi và chạy theo bốn hướng. Hàng cuối được lật để làm hướng phải. Trang bị Đôi Mắt Lục Nhãn để đổi model trên bản đồ, ảnh đội hình và mở Vô Lượng Không Xứ. [Hồ sơ anime chính thức](https://jujutsukaisen.jp/character/index_1st.php) · [Hồ sơ Gojo trên Oricon](https://us.oricon-group.com/news/2821/)
- **Furina** dùng 32 khung hình từ bộ ảnh người dùng cung cấp. Trọng kích chuyển giữa Ousia xanh đậm và Pneuma bạc sáng. E triệu hồi ba thành viên Salon hoặc Ca Sĩ Nước Nguồn. Đổi Arkhe giữ thời gian còn lại của triệu hồi. Điểm Náo Nhiệt thắp sáng sân khấu khi dùng Q. [Hồ sơ Furina trên HoYoWiki](https://wiki.hoyolab.com/pc/genshin/entry/4376) · [Hướng dẫn Furina trên KQM](https://keqingmains.com/q/furina-quickguide/)
- **Raiden Shogun** dùng 32 khung hình từ bộ ảnh người dùng cung cấp trên bản đồ, cùng ảnh chính diện cho banner Ngự Ảnh Chiêu Hồn và đội hình. Hàng cuối được lật để làm dáng đi sang phải. Raiden có chuỗi đánh năm đòn, Lôi Nhãn hỗ trợ đồng đội, vòng Ước Nguyện và trạng thái rút kiếm Mộng Tưởng Nhất Tâm. [Hồ sơ Raiden trên HoYoWiki](https://wiki.hoyolab.com/pc/genshin/entry/3836) · [Hướng dẫn Raiden trên KQM](https://keqingmains.com/q/raiden-quickguide/)
- **Nahida** dùng 32 khung hình từ bộ ảnh người dùng cung cấp và ảnh chính diện độ phân giải gốc trên banner Thảo Mộc Khai Trí. Bấm E để gieo Hạt Giống Skandha quanh Nahida. Giữ E và quét chuột hoặc kéo nút E trên màn hình để chọn tối đa 8 mục tiêu bằng Akasha. Q dựng Đền Maya với hiệu ứng thay đổi theo nguyên tố trong đội. [Hồ sơ Nahida trên HoYoWiki](https://wiki.hoyolab.com/pc/genshin/entry/2850/) · [Hướng dẫn Nahida trên KQM](https://keqingmains.com/q/nahida-quickguide/)
- **Kakashi Hatake** là nhân vật hệ Lôi 5★ trong banner Đa Vũ Trụ. Dạng thường chém và ném kunai, lao tới với Chidori và mở xoáy Kamui. Q hóa Susanoo xanh trong 12 giây để chém kiếm, lướt chém cường hóa và ném hai phi tiêu Kamui. Cả hai dạng dùng sprite từ ảnh người dùng cung cấp và có hoạt ảnh bốn hướng. [Hồ sơ Kakashi trên Naruto Official](https://naruto-official.com/en/news/01_1904) · [Kamui Shuriken trên Naruto Wiki](https://narutowiki.org/jutsu/kamui-shuriken)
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

## Chạy Co-op qua Internet

Game có máy chủ WebSocket cho phòng tối đa 4 người. Đặt tên khi tạo phòng và có thể để trống mật khẩu. Gửi mã phòng hoặc UID của chủ phòng cho bạn bè. Tìm UID hiển thị tên phòng, số chỗ và trạng thái mật khẩu.

1. Cài Node.js 22.13 trở lên. Chạy `npm ci` và `npm start` trong thư mục game.
2. Chơi trên máy đang chạy máy chủ tại `http://127.0.0.1:8787`. Các tab Live Server trên localhost cũng dùng cổng này.
3. Để mời bạn bè qua Internet, mở máy chủ qua HTTPS có hỗ trợ WebSocket. Có thể thử với `cloudflared tunnel --url http://127.0.0.1:8787`, rồi gửi đường dẫn HTTPS được in trong terminal. Hai người mở cùng đường dẫn. Link thử dùng được trong khi máy chủ và tunnel còn chạy. [Tài liệu Cloudflare Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)

Nếu trang game và máy chủ chạy ở hai tên miền khác nhau, điền địa chỉ `wss://ten-may-chu/coop` vào thẻ `meta[name="coop-server"]` trong `index.html` và đặt `COOP_ORIGINS` trên máy chủ bằng origin HTTPS của trang game. Đặt `COOP_RELAY_ONLY=1` nếu máy chủ chỉ cần phục vụ WebSocket. Máy chủ mặc định lắng nghe trên `127.0.0.1:8787`. Dùng `HOST` và `PORT` khi nền tảng lưu trữ yêu cầu cổng hoặc địa chỉ khác.

Máy chủ xử lý đăng ký và đăng nhập cho cả trang game tĩnh. Tài khoản đăng ký cũ trên từng trình duyệt được đặt lại khi mở bản mới. Người chơi đăng ký lại với UID cấp chung từ **80000**, rồi **80001**, **80002**. Người chơi có thể đăng nhập cùng tài khoản từ thiết bị khác qua cùng máy chủ. Tiến trình game lưu trong trình duyệt và tài khoản mới bắt đầu với bản lưu mới.

Máy chủ lưu tài khoản và bộ đếm UID trong `.data/accounts.sqlite`. Trên máy chủ triển khai, đặt `ACCOUNTS_DB_PATH` trỏ tới ổ đĩa lưu lâu dài để giữ tài khoản và dãy UID qua các lần khởi động lại. Phòng Co-op kết thúc khi chủ phòng rời hoặc máy chủ khởi động lại.

## Tài khoản và Co-op trên Cloudflare Workers Free

Trang game tiếp tục ở Vercel. Một Durable Object chạy đăng nhập và Co-op, đồng thời lưu tài khoản và dãy UID trong SQLite trên Cloudflare. Gói Workers Free có giới hạn sử dụng theo ngày. [Hạn mức Durable Objects](https://developers.cloudflare.com/durable-objects/platform/pricing/)

1. Đăng nhập tài khoản Cloudflare dùng gói Workers Free bằng `npx wrangler login`, sau đó chạy `npx wrangler deploy`. Cấu hình `wrangler.toml` đã cho phép trang `https://genshin-impact-2d-pearl.vercel.app` tham gia. Đổi `COOP_ORIGINS` nếu dùng tên miền khác. [Hướng dẫn triển khai Durable Objects](https://developers.cloudflare.com/durable-objects/get-started/)
2. Máy chủ của dự án là `genshin-impact-2d-coop.genshin-impact-2d.workers.dev`. Vercel chạy `npm run build`, dùng WebSocket của máy chủ này và xuất trang game vào `dist`. Nếu chuyển sang máy chủ khác, đặt biến Production `COOP_SERVER_URL` với giá trị `wss://<worker>.workers.dev/coop` rồi triển khai lại. [Biến môi trường Vercel](https://vercel.com/docs/environment-variables)
3. Mở trang Vercel, đăng ký, tạo phòng và tìm UID bằng trình duyệt thứ hai. Cả nhóm dùng cùng địa chỉ game khi chơi khác mạng hoặc lúc máy của nhà phát triển tắt.
