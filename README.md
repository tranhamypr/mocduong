# Mộc Dưỡng 12.0 – Foundation thử nghiệm
Cloudflare Pages: output public, không build.
1. Deploy bản AFF MASTER nâng cấp trước, giữ nguyên DB/R2/secrets hiện tại. Không reset DB.
2. Mở AFF Master, chọn danh mục Mộc Select và Đăng sản phẩm có ảnh.
3. Sửa public/aff-config.js: endpoint = URL Worker AFF thực tế + /api/public/moc. Không đưa token vào frontend. Commit và deploy Mộc Dưỡng.
4. Mộc Master cho phép thử ảnh thật từ máy, xuất/nhập cấu hình ảnh và duyệt nội dung. Đây là localStorage, không phải admin bảo mật hay đồng bộ đa thiết bị. Để ảnh hiển thị cho mọi khách, đặt ảnh được cấp quyền trong public/assets rồi thay giá trị mặc định trong photo() bằng đường dẫn tương ứng.
5. Đã loại bỏ URL ảnh spa cũ; mặc định SVG dự phòng, chưa có ảnh chụp mới.
6. Chưa có backend Mộc Dưỡng, D1/R2 riêng, đăng nhập, thanh toán, thư viện được kiểm duyệt. Không dùng admin local để lưu dữ liệu nhạy cảm.

## 13.0 – Worker bootstrap
Deploy command: npx wrangler deploy. After deployment /api/health reports binding presence. Add D1 DB and R2 MEDIA via dashboard, then run schema.sql in D1 Console. Configure ADMIN_PASSWORD and AFF_TOKEN as secrets. Do not commit passwords. Worker includes preliminary settings and affiliate APIs; AFF contract must be checked against actual AFF source. Existing UI remains localStorage; online admin and R2 upload not integrated yet. Public AFF endpoint configured to existing AFF Worker; requires upgraded AFF version and CORS. No existing data migration performed.
