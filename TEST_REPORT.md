# Báo cáo kiểm thử – Mộc Dưỡng Admin Master 2.0
Ngày 27/12/2026. Môi trường local: Node 24.24.0, Wrangler 4.177.0, D1/R2 local được tạo bởi Wrangler; các record test không được đóng gói. Không kết nối production.

| Hạng mục | Kết quả |
|---|---|
| D1 migrations 0001, 0002, 0003 | PASS, thực thi thành công trên D1 local |
| Wrangler deploy --dry-run | PASS, bundling và assets hoàn tất |
| HTTP kiểm thử tích hợp | 11 nhóm PASS (xem log dưới) |
| Thanh toán unit/integration SQLite + transport payOS test | 2 nhóm PASS, kiểm tra HMAC, giá backend, replay, sai số tiền, download, sở hữu |
| Chromium | PASS: Admin desktop/móvil, Shop/giỏ, AFF filter, tài khoản, homepage; không có JS page errors |
| Kiểm tra hiển thị | Xem ảnh chụp Admin desktop/mobile, form sản phẩm, homepage Mộc; giữ bộ màu và giao diện gốc. Sửa lỗi redirect Admin phát hiện trong lần chạy đầu |
| AFF MASTER phiên bản đang chạy | Chưa kiểm tra: bản ZIP Master tìm thấy chỉ chứa Dino/Mi. Bản vá tương thích đã tạo, chưa deploy |
| PayOS – giao dịch ngân hàng thật | Chưa kiểm tra: không có quyền truy cập Cloudflare Secrets hay kênh payOS thật |
| Backup D1 + R2 local | PASS; snapshot và manifest ghi thành công |
| Restore production | Chưa chạy; có script cho staging |
| GA4 báo cáo live, Cron live, tốc độ Core Web Vitals | Chưa kiểm tra domain/GA4/Cloudflare production |

Không sử dụng kết quả mô phỏng như bằng chứng đã thanh toán tiền thật. Không có mật khẩu/API thực trong ZIP. 
## Output HTTP
PASS health and real bindings
PASS admin rejects anonymous
PASS admin login and dashboard
PASS CSRF rejected
PASS CRUD publish and private draft
PASS real R2 private upload and unauthorized media
PASS product server price and private file omitted
PASS AFF push, no foreign category, no price, hide
PASS member role isolation, checkout without credentials fails closed, download denied
PASS webhook invalid signature rejected
PASS SEO settings, visits and real backup
All HTTP integration checks passed.

## Output payment test
> test
> node --test tests/payment.test.mjs

✔ HMAC known vector and canonical signing (31.541664ms)
✔ payment lifecycle: server-side price, signed responses, wrong amount, webhook replay, entitlement, ownership (333.508679ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 880.15458

## Output UI test
PASS desktop/mobile Admin, home, shop/cart, AFF filter, account; no JS errors

## Bổ sung 28/12/2026
Wrangler production dry-run: PASS. Binding DB -> mocduong-db; MEDIA -> mocduong-media; BACKUP -> mocduong-backup; SITE_URL -> https://mocduong.tranhamypr.workers.dev. Kiểm tra cấu hình/bundle, chưa áp dụng migration hoặc deploy remote.

## Mộc Dưỡng Admin Master 2.2 – 28/12/2026

Bản vá dựa đúng ZIP 2.1 Cloudflare. Không deploy production và không sửa D1/R2/Secrets production. Kết quả cũ bên trên là lịch sử của 2.0/2.1, không phải kết quả Chromium của bản 2.2.

| Hạng mục 2.2 | Kết quả thực tế |
|---|---|
| Kiểm tra syntax JS của các tệp sửa | PASS |
| D1 migration 0001–0003 trên DB Wrangler local mới | PASS |
| Wrangler production deploy --dry-run | PASS (DB, MEDIA, BACKUP, SITE_URL khớp) |
| Kiểm thử HTTP trên Worker thật + D1/R2 local | PASS 11/11 nhóm |
| Unit + regression (Node) | PASS 7/7: 4 kiểm thử giỏ, 1 kiểm thử handler giao diện, 2 kiểm thử thanh toán |
| Handler Shop trên DOM fixture | PASS: đúng nút sản phẩm, số lượng, tổng tiền, xóa, dữ liệu lưu; đây không phải trình duyệt thật |
| Chromium desktop/mobile sau vá | CHƯA HOÀN THÀNH: môi trường không có binary Chromium, yêu cầu tải trình duyệt bị HTTP 403. Đã kèm script tests/cart-browser.py để chạy lại. |
| payOS thật, AFF MASTER đang chạy, Cloudflare production | Chưa kiểm thử live, giữ nguyên cấu hình 2.1 |

Giỏ hàng dùng ID và lưu khóa mới `moc-cart-v2` (giữ khóa cũ); không đổi schema. Server vẫn chặn tên sản phẩm đã xuất bản trùng; ID giúp không nhầm giỏ khi đổi tên sản phẩm. Tên cũ không khớp duy nhất không tự phân bổ. Giá/giới hạn số lượng trên giao diện đồng nhất với server. So sánh file xác nhận toàn bộ CSS, ảnh, src Worker, Admin, migrations, wrangler.toml và cấu hình local không thay đổi. Không gói node_modules, .wrangler, DB/R2 test hay dữ liệu mẫu.
