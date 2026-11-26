import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

export const PAGE_SIZE = 10;

// Hook đã sửa (Mục 4.3.4c).
// Mỗi lần tham số đổi: huỷ request cũ bằng AbortController, nên phản hồi chậm của
// từ khoá cũ không thể ghi đè danh sách của từ khoá mới nhất.
export function useProductSearch({ q, category, status, page }) {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const params = { page, limit: PAGE_SIZE };
    if (q) params.q = q;
    if (category) params.category = category;
    if (status) params.status = status;

    setLoading(true);
    setError('');

    api
      .get('/products', { params, signal: controller.signal })
      .then((res) => {
        setProducts(res.data.data);
        setTotal(res.data.total);
        setLoading(false);
      })
      .catch((err) => {
        if (axios.isCancel(err)) return; // request do chính mình huỷ, bỏ qua
        setError(err.response?.data?.message ?? 'Không tải được danh sách');
        setLoading(false);
      });

    // Dọn dẹp: chạy trước lần gọi kế tiếp và khi rời trang
    return () => controller.abort();
  }, [q, category, status, page, reloadKey]);

  function reload() {
    setReloadKey((k) => k + 1);
  }

  return { products, total, loading, error, reload };
}
