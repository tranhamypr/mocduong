# MỘC DƯỠNG – ADMIN MASTER 2.2 (28/12/2026)

Nâng cấp từ `mocduong-main(1).zip`, commit nguồn 3d325ea03edd9e60a0483681edf99090e7a8e7d2. Giữ thiết kế Mộc 14.2, hình ảnh, bản đồ cơ thể, Studio, Mộc Bếp, nhật ký, lộ trình và các chức năng đang có; không đặt lại database hay API. Admin cũ lưu localStorage được thay bằng Admin bảo mật trên Worker. Dữ liệu thử nghiệm **không nằm trong bản ZIP**.

## Cập nhật 2.2 – chỉ sửa giỏ hàng, không thay giao diện

- Khi nhấn “Thêm vào giỏ”, chỉ các nút thuộc **đúng sản phẩm đã chọn** đổi trạng thái.
- Giỏ nhận diện bằng ID sản phẩm, không nhầm hai sản phẩm cùng tên. Dữ liệu giỏ cũ theo tên được đọc chuyển tiếp nếu tên khớp duy nhất; khóa localStorage cũ không bị xóa. Giỏ mới lưu ở `moc-cart-v2`. Tên cũ bị trùng hoặc hàng không còn công khai không tự gán vào sản phẩm khác.
- Sản phẩm số giới hạn 1 bản, sản phẩm vật lý tối đa 20 đơn vị/mặt hàng, tối đa 30 mặt hàng khác nhau, đồng nhất với kiểm tra server. Tạm tính và checkout cùng tính bằng ID, số lượng và giá danh mục hiện tại.
- Không đổi mã Worker, cơ sở dữ liệu/migration, API payOS, AFF, CSS, hình ảnh hay giao diện Admin. Không có dữ liệu thử nghiệm hoặc secret production trong ZIP.

### Cập nhật bằng trình duyệt, không dùng CMD

Nếu Worker `mocduong` hiện đã chạy 2.1 và liên kết GitHub:
1. Sao lưu source/commit đang hoạt động và dữ liệu production trước khi thay đổi.
2. Giải nén ZIP. Trên đúng repository và đúng nhánh Cloudflare đang dùng để deploy, cập nhật các tệp dưới đây đúng đường dẫn (không tải nguyên ZIP lên làm source). Có thể cập nhật toàn bộ source 2.2 sau khi so sánh các chỉnh sửa riêng mới hơn; nếu đã có 2.1 thì chỉ cần các file runtime sau:
   - `public/cart.js` (mới)
   - `public/bootstrap.js`, `public/index.html`, `public/app.js`
   - `public/v141.js`, `public/v142.js`, `public/master-public.js`
3. Theo dõi Deployments của Worker hiện tại. Nếu chưa liên kết GitHub, chọn luồng triển khai source hiện có của Worker, không tạo Worker mới.
4. Xác nhận các binding vẫn là DB, MEDIA, BACKUP và giữ nguyên Secrets payOS/Admin/AFF. **Không cần chạy lại SQL/migration cho riêng 2.2.**
5. Kiểm tra web, Admin tại `/admin.html`, nút giỏ hàng ở các sản phẩm khác nhau và tổng tiền trước khi thử giao dịch thật.

Nếu production còn phiên bản cũ trước 2.1 thì cần hoàn thành cài đặt nền tảng như hướng dẫn bên dưới; không chỉ cập nhật nhóm file giỏ hàng.

## 1. Những gì được bàn giao

- Admin tại `/admin.html`: đăng nhập, dashboard, bài viết, bài tập, ứng dụng, tài nguyên, danh mục, sản phẩm, đơn, thành viên, AFF, upload R2, SEO, Analytics, backup, nhật ký. `/#admin` chuyển sang Admin mới.
- D1 bảo toàn bảng settings/affiliate_products cũ; migration bổ sung không DROP bảng. Nội dung xuất bản lấy từ D1. Tệp công khai và riêng tư tách key trên R2, không xuất public key của file số qua API.
- Mộc Shop bán trực tiếp (VND); Mộc Select chỉ nhận dữ liệu AFF MASTER, không hiển thị giá. Sản phẩm thật được tạo bằng Admin, không tự sinh hàng hoặc giá giả.
- payOS: tạo mã đơn & link thanh toán trên server, chuyển khách tới trang QR chính thức, xác thực chữ ký, truy vấn payOS để kiểm tra số tiền/trạng thái; không xác nhận dựa trên returnURL, trình duyệt, hay thao tác Admin. Đơn PAID không bị Webhook lặp ghi đè; cấp quyền tải theo tài khoản mua và tệp trong ảnh chụp đơn hàng.
- Tài khoản khách: đăng ký username/password tối thiểu 10 ký tự, hash PBKDF2, session cookie HttpOnly/Secure/SameSite, phân tách admin/member, chống CSRF và giới hạn đăng nhập. Chưa có xác minh email, quên mật khẩu, quản trị nhiều cấp, hoàn tiền tự động hoặc quản lý tồn kho/vận chuyển theo hãng. Giá vật lý là giá sản phẩm; thiết lập chính sách giao hàng/giá trọn gói trước khi bán.
- SEO: metadata, canonical, Open Graph, JSON-LD, sitemap XML, robots.txt và đường dẫn công khai /bai/:id, /san-pham/:id. GA4 ID có thể nhập Admin, chỉ tải GA khi khách đồng ý; đếm lượt xem tổng hợp D1 không cần GA. Tăng cache ảnh R2, lazy-load ảnh và không tải demo sản phẩm.
- Sao lưu D1 và R2 sang bucket BACKUP riêng; snapshot chỉ được đánh dấu hoàn chỉnh khi có manifest. Script khôi phục vào DB/bucket staging mới, không tự ghi đè live.

## 2. Chạy local và kiểm thử (không dùng tiền thật)

Yêu cầu Node.js 22+ (kiểm thử với Node 24), npm.

```sh
npm ci
npx wrangler d1 migrations apply DB --local --config wrangler.local.toml
npm run dev
npm test
npm run check
```

Dev Local dùng DB/R2 riêng và mật khẩu thử nghiệm **local-only-test-password**, không phải tài khoản production. Nếu muốn chạy integration test HTTP, chạy server local và ở terminal khác: `MOC_TEST_URL=http://127.0.0.1:8787 npm run test:http`. Test tạo record thật trong DB local; KHÔNG chạy script test vào URL live. Script `tests/ui-smoke.py` cần Python Playwright và Chromium, có thể đặt CHROMIUM_PATH. Các kiểm thử payOS dùng chữ ký HMAC thật và response giả lập trong test, không phải giao dịch thật.

## 3. Chuẩn bị triển khai lên Cloudflare – KHÔNG tạo Worker mới

Bản cập nhật ngày 28/12/2026 đã cấu hình theo ảnh D1/R2 và URL Worker m cung cấp: DB → mocduong-db, MEDIA → mocduong-media, BACKUP → mocduong-backup; URL https://mocduong.tranhamypr.workers.dev. Không có Cloudflare credentials hoặc giá trị Secret trong ZIP. Chưa deploy production.
1. Mở Cloudflare → Workers & Pages → Worker **mocduong** đang dùng → Settings → Bindings. Kiểm tra khớp ba binding như trong wrangler.toml. Sửa tên binding D1 trên dashboard thành DB, giữ nguyên database đã tạo. Worker xác nhận là mocduong (workers.dev), không tạo Worker mới.
2. **Sao lưu production trước.** Ví dụ `npx wrangler d1 export DB --remote --output backups/pre-master.sql` sau khi cấu hình đúng binding. Thực hiện sao lưu R2 riêng trước khi đổi bất kỳ cấu hình production.
3. File wrangler.toml đã có sẵn DB, MEDIA, BACKUP, SITE_URL và cron 02:00 giờ Việt Nam mỗi ngày. Đối chiếu với dashboard trước khi deploy. Giữ cả hai bucket private và không đưa backup public.
4. Bảo toàn tất cả biến/secrets đang tồn tại, gồm `ADMIN_PASSWORD` (>=16 ký tự), `AFF_TOKEN`, `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`. Kiểm tra tên các secret trên dashboard, nếu hiện tại đặt tên khác thì map/chuyển tên an toàn. **Không gửi giá trị qua chat, không thêm vào Git, không chạy lại secret put nếu đã đúng.** Không dùng local config để deploy.
5. Trên checkout repo GitHub mới nhất, so sánh source và merge bản nâng cấp này (không xóa file/config có thay đổi mới hơn). Sau khi xác nhận binding và đã backup, chạy:
```sh
npm ci
npx wrangler login
npx wrangler d1 migrations list DB --remote
npx wrangler d1 migrations apply DB --remote
npx wrangler deploy --keep-vars
```
Đây là migration thêm mới. Nếu production đã có những bảng/cột từ phiên bản khác, kiểm tra schema và điều chỉnh migration tương thích trước khi áp dụng. Không chạy `schema.sql` thay migration trên DB đang hoạt động. Secrets không phải là vars; kiểm tra chúng vẫn có sau deploy.
6. Mở https://mocduong.tranhamypr.workers.dev/api/health. Các mục DB, MEDIA, Admin, payOS, AFF, BACKUP cần true. Đây chỉ kiểm tra binding có tồn tại, chưa phải kiểm tra kết nối cổng thanh toán.
7. Mở https://mocduong.tranhamypr.workers.dev/admin.html. Đăng nhập, thử tạo bài nháp và xuất bản, upload ảnh, tạo sản phẩm. Nếu phiên bản trước có nội dung localStorage, mở công cụ xuất JSON của bản cũ, nhập lại trong Admin mới; nhập chỉ tạo draft và bỏ qua ID đang tồn tại. Với hình tự chọn cũ, upload lại tệp vào R2 rồi điền URL vào thiết lập ảnh. Không xóa dữ liệu local cũ.

## 4. Kết nối AFF MASTER 

Xem `integration/aff-master/README.md` và bản vá kèm theo. Đã xác định hợp đồng push từ source AFF MASTER lưu ngày 24/12: /api/aff/categories GET, /api/aff/products POST với bearer token. Mộc chỉ nhận danh mục moc-tools, moc-kitchen, moc-mama, moc-face, moc-books. Nếu AFF MASTER hiện có Mộc, chỉ cập nhật MOC_URL/token nếu sai; nếu chưa, merge bản vá thận trọng. Thử đăng/sửa/đổi ảnh/ẩn một sản phẩm thật và đối chiếu Mộc Select. Không tạo thêm tài khoản AFF hay database Affiliate.

## 5. PayOS – hoàn tất trên kênh Mộc đã có

Tài liệu chính thức: https://payos.vn/docs/api/ . API tạo link: https://api-merchant.payos.vn/v2/payment-requests
1. Vào kênh payOS **Mộc Dưỡng** đang có, kiểm tra Webhook URL; cập nhật thành **https://mocduong.tranhamypr.workers.dev/api/payments/webhook** trên Worker Mộc. Không tạo kênh mới hoặc đổi khóa.
2. payOS sẽ gửi webhook kiểm tra; backend kiểm tra chữ ký. Nếu URL không thông, kiểm tra endpoint trên Cloudflare.
3. Trong Admin tạo sản phẩm test thật có giá nhỏ (vd 2.000đ), loại digital, upload PDF test riêng tư, xuất bản. Mở web như khách, đăng ký tài khoản test, mua sản phẩm và thanh toán QR trên payOS. Đây là giao dịch tiền thật: thực hiện khi chủ tài khoản sẵn sàng.
4. Kiểm tra Admin ID đơn, số tiền, payOS, tài khoản ngân hàng; sau PAID thử tải file và thử một tài khoản khác không mua phải bị 403. Kiểm tra lại cùng webhook không cấp quyền trùng. Không xác nhận bằng query string status.
5. Ẩn sản phẩm test. Đối với đơn CHECK_REQUIRED, vào Admin > Đơn hàng > Đối soát. Nếu payOS không tìm được orderCode, kiểm tra trạng thái trước khi tạo lại; không tự đánh dấu đã trả. Giao dịch trả thiếu hoặc lệch amount không được mở quyền tải. Hoàn tiền/quy trình đối soát lệch vẫn do quản trị thực hiện bên payOS và ngân hàng.

## 6. Sao lưu/khôi phục

- Admin > Sao lưu tạo bản sao thủ công. Cron chỉ chạy khi bật ở cấu hình live. Đặt quyền BACKUP riêng tư và hạn chế truy cập vì có dữ liệu đơn hàng, thông tin người dùng và password hash. Cần chính sách lưu giữ/xóa phù hợp.
- Snapshot Worker phù hợp dữ liệu nhỏ: tối đa 10.000 dòng mỗi bảng và 100 object/media; nếu vượt, trả lỗi và không ghi manifest. Không coi snapshot chưa có manifest là hoàn chỉnh. Snapshot đọc từng bảng, không phải snapshot giao dịch đồng thời: chọn giờ ít ghi dữ liệu; với production lượng lớn dùng D1 export/time travel và sao lưu R2 riêng qua công cụ S3/R2 đã được cấp quyền. 
- Tạo DB/bucket staging **trống**, không dùng tên live. Có thể dùng script hỗ trợ:
```sh
node scripts/restore-snapshot.mjs <backup-bucket> <snapshots/path/> <empty-staging-db> <empty-staging-media-bucket> --confirm-empty-staging
```
Script yêu cầu tên destination có chữ staging, không khôi phục session và không khôi phục Secrets. Kiểm tra DB, tệp R2, đơn/entitlement, Admin và checkout trên staging. Chuyển binding hoặc khôi phục live chỉ sau quyết định của chủ hệ thống. Script khôi phục chưa chạy với Cloudflare production.
- Cần thiết lập chính sách riêng tư, lưu giữ đơn hàng, đồng ý Analytics, và cơ chế hỗ trợ tài khoản / hoàn tiền trước khi vận hành rộng.

## 7. Trạng thái

Xem TEST_REPORT.md. Bản này đã bổ sung cấu hình tài nguyên theo dữ liệu m cung cấp, không tuyên bố đã deploy hoặc thanh toán thực tế trên OCB. Không có mã bí mật thật trong gói.
