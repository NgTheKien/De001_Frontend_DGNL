import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Pagination from '../components/Pagination.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useProductSearch, PAGE_SIZE } from '../hooks/useProductSearch.js';

const STATUS_VALUES = ['active', 'inactive'];

// page trên URL không hợp lệ (page=-3, page=abc...) thì coi là trang 1
function parsePage(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

export default function ProductListPage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL là nguồn sự thật duy nhất cho từ khoá, bộ lọc, trang (Mục 4.3.3)
  const q = (searchParams.get('q') ?? '').trim();
  const category = searchParams.get('category') ?? '';
  const rawStatus = searchParams.get('status') ?? '';
  const status = STATUS_VALUES.includes(rawStatus) ? rawStatus : '';
  const page = parsePage(searchParams.get('page'));

  const { products, total, loading, error, reload } = useProductSearch({ q, category, status, page });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Ô tìm kiếm có state riêng để gõ mượt; chỉ đẩy lên URL sau khi ngừng gõ 400 ms
  const [keyword, setKeyword] = useState(q);

  // URL đổi từ bên ngoài (Back/Forward, mở link) thì cập nhật lại ô tìm kiếm
  useEffect(() => {
    setKeyword((k) => (k.trim() === q ? k : q));
  }, [q]);

  // Debounce 400 ms
  useEffect(() => {
    const next = keyword.trim(); // từ khoá chỉ có khoảng trắng = không tìm
    if (next === q) return;
    const timer = setTimeout(() => updateParams({ q: next }), 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyword]);

  // page=999 vượt quá số trang thật thì đưa về trang cuối
  useEffect(() => {
    if (!loading && !error && total > 0 && page > totalPages) {
      updateParams({ page: totalPages }, { keepPage: true, replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, error, total, page, totalPages]);

  // Ghi thay đổi lên URL. Đổi từ khoá hoặc bộ lọc thì về trang 1 (Mục 4.3.1).
  function updateParams(changes, { keepPage = false, replace = false } = {}) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(changes).forEach(([key, value]) => {
          if (value === '' || value === null || value === undefined) next.delete(key);
          else next.set(key, String(value));
        });
        if (!keepPage) next.delete('page'); // không có page = trang 1
        return next;
      },
      { replace }
    );
  }

  function goToPage(p) {
    updateParams({ page: p === 1 ? '' : p }, { keepPage: true });
  }

  // Danh mục: dùng cho ô lọc và để đổi mã "keyboard" thành tên "Bàn phím"
  const [categories, setCategories] = useState([]);
  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data))
      .catch(() => setCategories([]));
  }, []);
  const categoryMap = {};
  categories.forEach((c) => {
    categoryMap[c.id] = c.name;
  });

  // Xoá (Mục 4.2.5)
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function handleConfirmDelete() {
    setDeleting(true);
    try {
      await api.delete(`/products/${toDelete.id}`);
      showToast('Đã xoá sản phẩm');
      reload(); // tải lại trang hiện tại để danh sách luôn đủ 10 dòng
    } catch (err) {
      showToast(err.response?.data?.message ?? 'Xoá không thành công');
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  return (
    <>
      <div className="toolbar">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          data-testid="add-button"
          className="primary"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      <div className="filters">
        <label className="sr-only" htmlFor="search-input">Tìm kiếm</label>
        <input
          id="search-input"
          data-testid="search-input"
          type="search"
          placeholder="Tìm theo tên hoặc SKU..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />

        <label className="sr-only" htmlFor="category-filter">Danh mục</label>
        <select
          id="category-filter"
          data-testid="category-filter"
          value={category}
          onChange={(e) => updateParams({ category: e.target.value })}
        >
          <option value="">Tất cả</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor="status-filter">Trạng thái</label>
        <select
          id="status-filter"
          data-testid="status-filter"
          value={status}
          onChange={(e) => updateParams({ status: e.target.value })}
        >
          <option value="">Tất cả</option>
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
      </div>

      {loading && <p data-testid="loading" className="muted">Đang tải...</p>}

      {!loading && error && (
        <div data-testid="error-message" className="error-box">
          <p>{error}</p>
          <button type="button" data-testid="retry-button" onClick={reload}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <p data-testid="empty-state" className="muted">Không có sản phẩm nào.</p>
      )}

      {!loading && !error && products.length > 0 && (
        <>
          <ProductTable
            products={products}
            categoryMap={categoryMap}
            onEdit={(p) => navigate(`/products/${p.id}/edit`)}
            onDelete={(p) => setToDelete(p)}
          />
          <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
        </>
      )}

      {toDelete && (
        <ConfirmDialog
          message={`Xoá sản phẩm "${toDelete.name}"?`}
          busy={deleting}
          onNo={() => setToDelete(null)}
          onYes={handleConfirmDelete}
        />
      )}
    </>
  );
}
