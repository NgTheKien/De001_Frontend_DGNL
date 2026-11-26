# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (REACTJS) – ĐỀ 01

## Thông tin sinh viên

- Họ tên: Nguyễn Thế Kiên
- Lớp: K24-...
- Repository: https://github.com/NgTheKien/De001_Frontend_DGNL
- Mã commit P2: ...

---

## 4.1. Giao diện danh sách sản phẩm

- Đã làm: header "OfficeMart Admin", main có h1 "Sản phẩm" + nút "Thêm sản phẩm", bảng 7 cột.
- Tách ProductTable (nhận `products`) và ProductRow (nhận `product`), truyền qua props.
- Giá format bằng `Intl.NumberFormat('vi-VN')` + " ₫". Trạng thái là badge xanh/xám, tồn kho 0 hiện "Hết hàng" màu đỏ.
- Dưới 768px: ẩn thead, mỗi `tr` thành 1 thẻ, `td` xếp dọc, label lấy từ `data-label`. Đã thử ở 375px, không có cuộn ngang.

## 4.2. Thêm, sửa, xoá qua API

- Danh sách lấy từ `GET /api/products`, có loading, lỗi (hiện message của server + nút Thử lại), rỗng.
- Một form `ProductFormPage` dùng chung cho `/products/new` và `/products/:id/edit`.
- Validate trước khi gọi API (`utils/validate.js`). Có lỗi thì hiện dưới từng ô, không gửi request.
- Lúc đang lưu thì khoá nút, nên bấm nhiều lần cũng chỉ gửi 1 POST. Lỗi 409 hiện ở ô SKU, giữ nguyên dữ liệu đã nhập.
- Sửa: GET theo id để điền sẵn form, lưu bằng PUT. id không có thì hiện "Không tìm thấy sản phẩm".
- Xoá: hộp xác nhận tự làm. Huỷ thì không gọi API, đồng ý thì gọi DELETE, có toast.
- Toast làm bằng Context để thông báo vẫn hiện sau khi chuyển trang.

## 4.3. Tìm kiếm, lọc, phân trang

- Từ khoá, danh mục, trạng thái, trang đều lưu trên URL (`useSearchParams`). URL là nguồn dữ liệu chính, nên mở link có sẵn hay bấm Back/Forward đều hiển thị đúng.
- Ô tìm kiếm có state riêng, debounce 400 ms bằng `setTimeout` + `clearTimeout` trong cleanup. Gõ liền "ban" chỉ ra 1 request.
- Đổi từ khoá hoặc bộ lọc thì xoá `page` khỏi URL, tức là về trang 1.
- Tổng số trang = `Math.ceil(total / 10)`. Hiển thị dạng "2 / 12", nút Trước/Sau bị khoá ở trang đầu/cuối.

---

## 4.3.4. Phản biện mã do AI sinh

### a) Thao tác làm hiển thị sai

1. Cho trang danh sách dùng hook `src/ai/useProductSearch_ai.js`, chạy `npm run api:cham`.
2. Gõ `ban` vào ô tìm kiếm, đợi request được gửi (request này trễ 2,5 s).
3. Ngay sau đó xoá đi và gõ `chuot` (request trễ 0,1 s).

- **Kết quả hiển thị:** bảng hiện đúng các sản phẩm chuột, nhưng khoảng 2 s sau bị đổi thành kết quả của "ban", trong khi ô tìm kiếm và URL vẫn là `chuot`.
- **Kết quả đúng:** bảng luôn là kết quả của `chuot`, kết quả "ban" không được hiện ra.

### b) Vì sao sai

- useEffect của hook gửi request mới mỗi lần `q` đổi, nhưng không có cleanup và không có AbortController, nên request cũ vẫn chạy tiếp.
- Request "ban" gửi trước nhưng về sau. Khi về, nó vẫn gọi `setData` / `setTotal` nên ghi đè kết quả "chuot". Request nào về cuối cùng thì thắng, không phải request của từ khoá mới nhất (race condition).
- `finally` của request cũ còn tắt loading sớm khi request mới chưa về.
- Lỗi phụ: `setError(err.message)` hiện câu tiếng Anh của axios, không phải message của server.

### c) Cách sửa (`src/hooks/useProductSearch.js`)

- Mỗi lần effect chạy thì tạo `new AbortController()`, truyền `signal` vào `api.get`.
- Effect trả về `() => controller.abort()`. Tham số đổi thì React gọi hàm này, request cũ bị huỷ.
- Trong catch, nếu `axios.isCancel(err)` thì bỏ qua (không set lỗi, không tắt loading).
- Lỗi lấy từ `err.response?.data?.message`.
- Chạy lại bước ở ý a: Network thấy request "ban" bị (canceled), bảng chỉ hiện kết quả chuột.

---

## 4.3.5. Nhật ký dùng AI

| # | Câu lệnh chính gửi AI | AI đưa ra (file) | Quyết định | Lý do | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Viết hook tải sản phẩm theo q, category, status, page, huỷ request cũ bằng AbortController | Hook có AbortController + cleanup abort + `axios.isCancel` (src/hooks/useProductSearch.js) | Giữ | Đúng yêu cầu 4.3.4c, sửa được race condition của hook AI cũ | `npm run api:cham`, gõ "ban" rồi đổi "chuot": Network thấy request ban (canceled), bảng chỉ hiện chuột |
| 2 | Debounce ô tìm kiếm 400 ms và đồng bộ từ khoá, bộ lọc, trang lên URL | `setTimeout` 400 ms + `clearTimeout`, `useSearchParams` (src/pages/ProductListPage.jsx) | Sửa | Thêm `trim()` để từ khoá toàn dấu cách không gửi `q`; đổi bộ lọc thì xoá `page` để về trang 1 | Gõ liền "ban": Network chỉ có 1 request. Mở `/products?q=chuot&page=2` hiện đúng, Back/Forward đúng |
| 3 | Phân tích vì sao `useProductSearch_ai.js` hiển thị sai khi mạng chậm | Giải thích lỗi race condition, gợi ý thêm cleanup | Giữ ý, tự viết lại | Đối chiếu code thật thấy không có cleanup và set state vô điều kiện, đúng như phân tích | Tái hiện được lỗi theo các bước ở 4.3.4a |

---

## Ghi chú (trường hợp biên)

- Từ khoá chỉ có dấu cách: `trim()` xong là rỗng, coi như không tìm.
- `page=-3`, `page=0`, `page=abc`: đưa về trang 1.
- `page=999`: tải xong biết `total` thì tự chuyển về trang cuối (dùng `replace` để không thêm mục lịch sử).
- `status` trên URL không phải active/inactive: coi là "Tất cả".
- Xoá xong thì tải lại trang hiện tại để vẫn đủ 10 dòng.
