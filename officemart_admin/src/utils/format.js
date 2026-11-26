// 1290000 -> "1.290.000 ₫"
export function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN').format(price) + ' ₫';
}
