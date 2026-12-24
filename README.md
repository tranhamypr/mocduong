# Mộc Dưỡng 11.0
Cloudflare Pages: output directory public, build command trống.
## AFF
Sửa public/aff-config.js: endpoint là URL API danh mục công khai thực tế của AFF MASTER (không dùng token bí mật ở frontend); categoryIds là danh sách ID danh mục dành riêng Mộc Dưỡng. API cần CORS cho domain Mộc Dưỡng, trả mảng hoặc {products: [...]}, trường title, external_url, image_url (hoặc cover_url/cover_path), category_id, status. Nếu dùng cover_path tương đối, API nên trả URL ảnh tuyệt đối. Không cấu hình endpoint thì hiển thị danh mục mẫu, không có link mua. Không dùng endpoint chung nếu chưa lọc danh mục. Trang chủ lấy 8 sản phẩm đầu, trang Select lấy toàn bộ dữ liệu trả về. Không hiển thị giá. Chưa xác minh API thực tế.
Ảnh lifestyle vẫn là URL ngoài từ bản cũ, SVG dự phòng. Không có backend thanh toán.
