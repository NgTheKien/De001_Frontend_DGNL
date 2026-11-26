// Kiểm tra dữ liệu form sản phẩm (Mục 4.2.2).
// Trả về object lỗi, ví dụ { sku: '...' }. Object rỗng = hợp lệ.
export function validateProduct(form) {
  const errors = {};

  const name = form.name.trim();
  if (name.length < 3 || name.length > 100) {
    errors.name = 'Tên phải từ 3 đến 100 ký tự';
  }

  // 3 chữ in hoa, dấu gạch ngang, 4 chữ số. Ví dụ: KEY-0001
  if (!/^[A-Z]{3}-\d{4}$/.test(form.sku)) {
    errors.sku = 'SKU phải có dạng ABC-1234 (3 chữ in hoa, gạch ngang, 4 chữ số)';
  }

  if (!form.category) {
    errors.category = 'Vui lòng chọn danh mục';
  }

  const price = Number(form.price);
  if (String(form.price).trim() === '' || !(price > 0)) {
    errors.price = 'Giá phải là số lớn hơn 0';
  }

  const stock = Number(form.stock);
  if (String(form.stock).trim() === '' || !Number.isInteger(stock) || stock < 0) {
    errors.stock = 'Tồn kho phải là số nguyên, không âm';
  }

  return errors;
}
