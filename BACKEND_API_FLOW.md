# Tài liệu luồng Backend, API, phân quyền và validation

Tài liệu này mô tả **mã nguồn backend hiện tại** của GearGamingTMDT. Backend là Node.js thuần dùng `node:http`; dữ liệu được lưu trong `server/data.json`.

## 1. Cách chạy và điểm vào

```bash
npm run server
```

`server/index.js` là điểm vào tối giản:

1. Lấy cổng từ `PORT`, mặc định `3001`.
2. Tạo HTTP server bằng `createServer(handleRequest)`.
3. Lắng nghe tại `http://localhost:3001`.

Mọi request sau đó đi vào `handleRequest` trong `server/routes/index.js`.

## 2. Kiến trúc và luồng request chung

```text
React component
  -> src/lib/api.js (fetch + Bearer token)
  -> HTTP request /api/...
  -> server/index.js
  -> server/routes/index.js
  -> server/routes/<module>Routes.js
  -> server/controllers/<module>Controller.js
  -> middleware xác thực/phân quyền (nếu endpoint yêu cầu)
  -> server/services/<module>Service.js
  -> server/database.js
  -> server/data.json
  -> JSON response -> frontend
```

Vai trò của từng lớp:

| Lớp | Trách nhiệm |
|---|---|
| `routes` | Ghép HTTP method + URL với controller phù hợp. |
| `controllers` | Đọc JSON body, gọi middleware, gọi service và trả HTTP status/response. |
| `services` | Nghiệp vụ: CRUD, validate, tính toán, cập nhật dữ liệu. |
| `middleware` | Xác thực Bearer token và kiểm tra role. |
| `utils` | Validation, response JSON, trạng thái order. |
| `database.js` | Đọc/ghi `data.json`, kiểm tra cấu trúc dữ liệu. |

`routes/index.js` lần lượt thử các module route: auth, product, cart, order, account, dashboard. Nếu không module nào nhận request, server trả:

```json
{ "message": "Route not found." }
```

với HTTP `404`. Request `OPTIONS` được trả `204` để hỗ trợ CORS.

## 3. API hiện có và quyền truy cập

`Authorization` có dạng:

```http
Authorization: Bearer <token>
```

| Method | URL | Mục đích | Quyền |
|---|---|---|---|
| `GET` | `/health` | Kiểm tra server hoạt động | Public |
| `POST` | `/api/auth/register` | Đăng ký customer | Public |
| `POST` | `/api/auth/login` | Đăng nhập, lấy token | Public |
| `POST` | `/api/auth/logout` | Hủy session hiện tại | Đã đăng nhập |
| `GET` | `/api/auth/me` | Lấy user hiện tại | Đã đăng nhập |
| `GET` | `/api/products` | Lấy sản phẩm | Public |
| `POST` | `/api/products` | Tạo sản phẩm | Admin hoặc Staff |
| `PUT` | `/api/products/:id` | Sửa sản phẩm | Admin hoặc Staff |
| `DELETE` | `/api/products/:id` | Xóa sản phẩm | Admin hoặc Staff |
| `GET` | `/api/cart` | Lấy giỏ của chính mình | Đã đăng nhập |
| `POST` | `/api/cart` | Lưu giỏ của chính mình | Đã đăng nhập |
| `GET` | `/api/orders` | Customer xem đơn của mình; Admin/Staff xem toàn bộ | Đã đăng nhập |
| `POST` | `/api/orders` | Tạo đơn từ giỏ hiện tại | Đã đăng nhập |
| `PUT` | `/api/orders/:id/status` | Đổi trạng thái đơn | Admin hoặc Staff |
| `GET` | `/api/accounts` | Danh sách account | Admin |
| `POST` | `/api/accounts` | Tạo account | Admin |
| `GET` | `/api/accounts/:id` | Lấy một account | Admin |
| `PUT` | `/api/accounts/:id` | Sửa account | Admin |
| `DELETE` | `/api/accounts/:id` | Xóa account | Admin |
| `GET` | `/api/dashboard` | Thống kê và đơn gần đây | Admin hoặc Staff |

## 4. Luồng xác thực và phân quyền

### 4.1 Loại token hiện tại

Project **không dùng JWT**. Sau khi đăng ký/đăng nhập, `authService` tạo token UUID ngẫu nhiên và lưu trong mảng `sessions` của `data.json`:

```json
{ "token": "uuid", "userId": "uuid", "createdAt": "ISO date" }
```

Frontend lưu token vào `localStorage` với key `gearmax_token`; `src/lib/api.js` tự thêm token vào các request cần đăng nhập.

### 4.2 Các hàm trong `server/middleware/authMiddleware.js`

| Hàm | Mô tả |
|---|---|
| `getBearerToken(req)` | Đọc header `Authorization`; chỉ chấp nhận scheme `Bearer`, trả chuỗi token hoặc chuỗi rỗng. |
| `authenticate(req, res)` | Kiểm tra token, đọc DB, tìm session và user. Nếu hợp lệ, gắn dữ liệu an toàn vào `req.user` và token vào `req.authToken`. Nếu thiếu/sai/locked trả `401`. |
| `requireRole(req, res, roles)` | Hàm nội bộ kiểm tra role của `req.user`; không đủ quyền trả `403`. |
| `requireAdmin(req, res)` | Chỉ chấp nhận role `admin`. |
| `requireStaff(req, res)` | Chỉ chấp nhận role `staff`. |
| `requireAdminOrStaff(req, res)` | Chấp nhận `admin` hoặc `staff`. |

Ví dụ endpoint đổi trạng thái order gọi theo thứ tự:

```text
PUT /api/orders/:id/status
  -> authenticate()
  -> requireAdminOrStaff()
  -> updateOrderStatus()
```

Customer gọi endpoint này nhận `403`; token không tồn tại hoặc không gửi token nhận `401`.

### 4.3 Các hàm xác thực trong `server/services/authService.js`

| Hàm | Mô tả |
|---|---|
| `hashPassword(password)` | Sinh salt ngẫu nhiên và hash mật khẩu bằng `scrypt`; kết quả có prefix `scrypt$`. |
| `verifyPassword(password, storedPassword)` | So sánh password với hash scrypt bằng `timingSafeEqual`. Dữ liệu password cũ chưa hash vẫn được so sánh an toàn để tương thích. |
| `register(body)` | Validate thông tin, kiểm tra email trùng, tạo user role `customer`, hash password, tạo session/token, ghi DB; trả `201`. |
| `login(body)` | Validate email/password, tìm user, xác minh password, từ chối account locked, thay session cũ bằng session mới; trả user an toàn và token. |
| `logout(token)` | Xóa đúng session có token đó; user sẽ không thể tiếp tục gọi API bảo vệ. |
| `safeUser(user)` | Hàm nội bộ loại bỏ `password` trước khi trả response. |
| `isScryptHash(value)` | Hàm nội bộ nhận diện password đã được hash scrypt. |

## 5. Luồng các module API

### 5.1 Auth

**Đăng ký**: `POST /api/auth/register` -> `authController.register` -> `authService.register` -> ghi `users` và `sessions` -> trả `{ user, token }` với `201`.

**Đăng nhập**: `POST /api/auth/login` -> `authController.login` -> `authService.login` -> tạo token session mới -> trả `{ user, token }` với `200`.

**Lấy user hiện tại**: `GET /api/auth/me` -> `authenticate` -> trả `{ user }`.

### 5.2 Product CRUD

`productRoutes.js` ánh xạ GET/POST `/api/products` và PUT/DELETE `/api/products/:id`.

| Hàm service | Hành vi |
|---|---|
| `getProducts()` | Đọc và trả toàn bộ `products`. |
| `createProduct(body)` | Validate, sinh ID số tiếp theo, thêm product, ghi DB, trả `201`. |
| `updateProduct(id, body)` | Validate, tìm product; không thấy trả `404`, có thì cập nhật và ghi DB. |
| `deleteProduct(id)` | Tìm/xóa product; đồng thời loại sản phẩm đó khỏi cart để tránh cart tham chiếu product đã xóa. |
| `getNextProductId(products)` | Hàm nội bộ lấy ID số lớn nhất + 1. |

GET product là public. Các thao tác ghi phải qua `authenticate` và `requireAdminOrStaff`.

### 5.3 Cart

Cart luôn gắn với `req.user.id`, nên user không thể truyền `userId` để thao tác giỏ của người khác.

| Hàm service | Hành vi |
|---|---|
| `getCart(userId)` | Lấy cart của user, ghép thông tin product hiện hành để trả items. |
| `saveCart(userId, items)` | Validate items, tạo mới hoặc thay thế cart của đúng user, sau đó ghi DB. |
| `getCartResponseItems(cartItems, products)` | Hàm nội bộ: map `productId` sang dữ liệu product để response có thông tin hiển thị. |

### 5.4 Order

**Tạo order**: `POST /api/orders` phải đăng nhập. Backend không tin `total` hoặc `items` từ client: nó lấy cart đang lưu trong DB, kiểm tra stock, tự tính tiền, trừ tồn kho, xóa cart và ghi order.

| Hàm service | Hành vi |
|---|---|
| `createOrderLines(cartItems, products)` | Hàm nội bộ: kiểm tra cart không rỗng, product tồn tại, quantity nguyên dương, cộng quantity trùng, kiểm tra stock, tính `subtotal` và `total`. |
| `createOrder(user, body)` | Tạo ID UUID, lấy họ tên/số điện thoại từ body hoặc user, dùng địa chỉ và payment method, status mặc định `pending`, ghi order/stock/cart. |
| `getOrders(user)` | Admin/Staff nhận toàn bộ orders; Customer chỉ nhận order có `userId` của họ. Bổ sung email từ danh sách user nếu order chưa có email. |
| `updateOrderStatus(id, status)` | Chỉ nhận status hợp lệ, tìm order, cập nhật status và ghi DB. |

Các trạng thái hợp lệ được dùng chung trong `server/utils/orderStatus.js`:

```text
pending -> processing -> shipping -> completed
cancelled
```

`ORDER_STATUSES` là danh sách nguồn; `isOrderStatus(status)` kiểm tra giá trị gửi lên.

### 5.5 Account CRUD

Toàn bộ route account yêu cầu `authenticate` + `requireAdmin`.

| Hàm service | Hành vi |
|---|---|
| `getAccounts()` | Trả toàn bộ account ở dạng an toàn, không có password. |
| `getAccount(id)` | Trả một account hoặc `404`. |
| `createAccount(body)` | Validate, kiểm tra email trùng, hash password, tạo account và ghi DB. |
| `updateAccount(id, body)` | Giữ các field không gửi, validate kết quả, kiểm tra email trùng, cập nhật DB. |
| `deleteAccount(id, currentUserId)` | Không cho xóa chính mình; xóa account và session liên quan. |
| `toSafeAccount(user)` | Hàm nội bộ loại password. |
| `getAccountUpdate(user, body)` | Hàm nội bộ ghép giá trị cũ và giá trị cập nhật trước khi validate. |

### 5.6 Dashboard

`GET /api/dashboard` yêu cầu Admin hoặc Staff. `dashboardService.getDashboard()` đọc DB và tính tổng product/user/order, doanh thu, thống kê theo status, recent orders, top product và inventory.

Các helper nội bộ:

| Hàm | Mô tả |
|---|---|
| `getSafeOrderStatus(value)` | Chuyển status không hợp lệ thành `pending` khi thống kê. |
| `getOrderTimestamp(order)` | Đọc `createdAt` an toàn để sort/lọc thời gian. |
| `getStartOfDay(date)` | Lấy mốc đầu ngày. |
| `getOrderLineSubtotal(item)` | Ưu tiên `subtotal`, thiếu thì tính `price × quantity`. |
| `getOrderTotal(order)` | Ưu tiên `order.total`, thiếu thì cộng các dòng hàng. |
| `toDashboardOrder(order)` | Chuẩn hóa order cho `recentOrders`. |

## 6. Validation

Validation tập trung ở `server/utils/validators.js`.

| Hàm | Quy tắc |
|---|---|
| `getTrimmedString(value)` | Chỉ nhận string, cắt khoảng trắng đầu/cuối; giá trị khác trả chuỗi rỗng. |
| `validateEmail(value)` | Phải có dạng email cơ bản `text@domain.tld`. |
| `validatePhone(value)` | Chấp nhận số Việt Nam `0` + 9 số hoặc `+84` + 9 số. |
| `validatePassword(value)` | Ít nhất 6 ký tự. |
| `validateFullname(value)` | Tối thiểu 2 ký tự; chỉ chấp nhận chữ Unicode, khoảng trắng, `.`, `'`, `-`. |
| `parseProductPrice(value)` | Chấp nhận số nguyên dương hoặc chuỗi giá có dấu phân cách hàng nghìn và ký hiệu tiền tệ; trả số nguyên hoặc `null`. |
| `parseProductStock(value)` | Chấp nhận số nguyên không âm ở dạng số hoặc chuỗi; lỗi trả `null`. |
| `validateProductInput(body)` | Kiểm tra name >= 2, category, price > 0, stock >= 0; chuẩn hóa product để create/update. |
| `validateAccountValues(account, options)` | Kiểm tra email, name, phone, role (`admin/staff/customer`), status (`active/locked`) và password khi bắt buộc. |
| `validateCartItems(items, products)` | Kiểm tra items là array, `productId` tồn tại, quantity nguyên dương; gộp các item trùng product. |

Validation riêng của order nằm trong `orderService.createOrderLines()` và `updateOrderStatus()` vì cần tra dữ liệu sản phẩm/đơn hiện tại.

Ngoài validation field, `server/utils/response.js` có `readJsonBody(req)`:

1. Chỉ nhận JSON object, không nhận array/null.
2. Giới hạn body tối đa 1 MB.
3. JSON sai hoặc quá lớn được controller chuyển thành HTTP `400`.

## 7. Response, HTTP status và CORS

`server/utils/response.js` cung cấp các hàm `send`, `success`, `created`, `badRequest`, `unauthorized`, `forbidden`, `notFound`, `conflict`, `serverError`.

| Status | Ý nghĩa trong project |
|---|---|
| `200` | Đọc/cập nhật thành công. |
| `201` | Tạo account, product hoặc order thành công. |
| `204` | Preflight `OPTIONS`. |
| `400` | Body hoặc dữ liệu validation không hợp lệ. |
| `401` | Thiếu token, token sai, session không tồn tại hoặc user locked. |
| `403` | Đã xác thực nhưng không đủ role. |
| `404` | Không tìm thấy resource hoặc route. |
| `409` | Trùng email hoặc không đủ tồn kho. |
| `500` | Lỗi không dự kiến khi xử lý. |

Response luôn là JSON UTF-8. CORS hiện cho phép mọi origin (`Access-Control-Allow-Origin: *`) và các method `GET, POST, PUT, DELETE, OPTIONS` cùng header `Content-Type, Authorization`.

## 8. Database

`server/database.js` quản lý `server/data.json`.

| Hàm | Mô tả |
|---|---|
| `validateDatabase(data)` | Bảo đảm DB là object và có các mảng `users`, `sessions`, `carts`, `orders`, `products`. |
| `ensureDb()` | Nếu file chưa có thì tạo dữ liệu khởi tạo; nếu có thì đọc/parse/validate. |
| `loadDb()` | Đọc mới từ file và trả DB đã validate. |
| `saveDb(data)` | Validate rồi ghi toàn bộ JSON ra file. |

Các collection chính:

```text
users     : tài khoản và password hash
sessions  : token UUID -> userId
carts     : giỏ hàng theo userId
orders    : đơn hàng, item, total, status
products  : catalog và stock
```

## 9. Frontend gọi API ở đâu?

`src/lib/api.js` là gateway duy nhất của frontend đến backend.

- `API_BASE` dùng biến môi trường `VITE_API_BASE`; nếu không có sẽ dùng `http://localhost:3001`.
- `request(path, options)` dùng `fetch`, thêm `Content-Type: application/json`, tự thêm Bearer token nếu được truyền, parse JSON và ném lỗi khi HTTP không thành công.
- Các hàm export như `loginUser`, `getProducts`, `saveCart`, `placeOrder`, `getOrders`, `updateOrderStatus`, `getDashboard` tương ứng với các endpoint trong tài liệu này.

## 10. Lưu ý bảo mật khi deploy

Hiện tại cơ chế này phù hợp cho bài tập/demo hoặc môi trường nội bộ. Khi deploy thật nên bổ sung HTTPS, expiry/rotation cho session, CORS theo domain cụ thể, rate limit cho login, logging, database thật và bảo vệ token khỏi XSS. Đây là hướng nâng cấp, không phải thay đổi đang có trong source hiện tại.
