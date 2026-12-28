# AFF MASTER → Mộc Dưỡng
Bản AFF MASTER tìm thấy trong thư viện ngày 24/12/2026 chỉ có site dino, mi. Mộc đã có receiver thật (/api/aff/categories và /api/aff/products) đúng hợp đồng push của source này; không chạy cơ sở dữ liệu AFF độc lập. Bảng affiliate_products hiện có là bản chiếu chỉ đọc của các sản phẩm đã xuất bản từ AFF MASTER; không lưu giá.
 
Nếu repo AFF MASTER mới nhất đã có site moc, KHÔNG áp bản vá cũ: kiểm tra endpoint + token và kiểm tra lại cơ chế gửi khi lưu, đổi ảnh, ẩn và đăng. Nếu chưa có Mộc, trên checkout AFF MASTER mới nhất: `git apply --check /path/to/moc-integration.patch`, nếu hợp lệ mới `git apply /path/to/moc-integration.patch`; nếu conflict thì merge thủ công các thay đổi tương đương. Không thay ID D1, R2, AI hoặc dữ liệu Dino/Mi. Không copy source AFF cũ đè repo mới.

Cấu hình ở Worker AFF MASTER:
- biến MOC_URL = https://mocduong.tranhamypr.workers.dev (không có dấu / ở cuối).
- secret MOC_TOKEN = cùng giá trị AFF_TOKEN đã cấu hình ở Worker Mộc (không gửi qua chat/Git).
- deploy AFF MASTER với các binding, secret hiện tại; nếu Mộc đã có token thì giữ nguyên.

Kiểm tra: vào AFF MASTER, danh mục Mộc phải xuất hiện; chọn sản phẩm thật, chọn một danh mục Mộc, bấm Đăng. Mở Mộc Admin > Mộc Select hoặc /select. Sửa mô tả và ảnh, kiểm tra website cập nhật sau tải lại; Ẩn và kiểm tra sản phẩm biến mất. Chỉ Mộc được gửi vào Mộc, không gửi danh mục Dino/Mi. Lỗi kết nối hiển thị tại AFF MASTER; retry Đăng khi lỗi. Bản vá được viết dựa trên bản source đã lưu, chưa kiểm tra được bản AFF đang chạy hoặc token thật.
