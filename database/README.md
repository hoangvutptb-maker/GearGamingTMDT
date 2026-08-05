# Cài database GearMax trên phpMyAdmin

1. Trong cPanel/hosting, tạo một MySQL Database và một MySQL User.
2. Gán user vào database với quyền `ALL PRIVILEGES`.
3. Mở phpMyAdmin, chọn đúng database vừa tạo.
4. Chọn **Import** và tải file `gearmax.sql` trong thư mục này.
5. Cấu hình các biến môi trường cho ứng dụng Node.js:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=ten_user_mysql
DB_PASSWORD=mat_khau_mysql
DB_NAME=ten_database_mysql
DB_SSL=false
```

6. Khởi động lại backend Node.js. Khi `DB_HOST`, `DB_USER` và `DB_NAME` có giá trị, backend tự dùng MySQL. Khi các biến này bỏ trống, backend tiếp tục dùng `server/data.json` để preview local.

## Xuất lại dữ liệu

Nếu dữ liệu local trong `server/data.json` thay đổi trước lúc đưa lên host, chạy:

```bash
npm run db:export
```

Sau đó import lại `database/gearmax.sql`.

> phpMyAdmin chỉ nhận file SQL. Thư mục `dist` và backend Node.js phải được triển khai ở phần quản lý file/Node.js của hosting, không upload vào phpMyAdmin.
