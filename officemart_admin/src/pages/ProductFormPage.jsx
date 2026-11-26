import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import { validateProduct } from '../utils/validate.js';
import { useToast } from '../context/ToastContext.jsx';

const EMPTY_FORM = { name: '', sku: '', category: '', price: '', stock: '0', status: 'active' };

function FieldError({ name, errors }) {
  if (!errors[name]) return null;
  return (
    <p data-testid={`field-error-${name}`} className="field-error">
      {errors[name]}
    </p>
  );
}

// Một form dùng cho cả thêm (/products/new) và sửa (/products/:id/edit)
export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const showToast = useToast();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);

  // Lựa chọn của ô category lấy từ API (Mục 4.2.2)
  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data))
      .catch(() => setCategories([]));
  }, []);

  // Chế độ sửa: điền sẵn dữ liệu (Mục 4.2.4)
  useEffect(() => {
    if (!isEdit) return;
    const controller = new AbortController();

    setLoading(true);
    setNotFound(false);
    setLoadError('');

    api
      .get(`/products/${id}`, { signal: controller.signal })
      .then((res) => {
        const p = res.data;
        setForm({
          name: p.name,
          sku: p.sku,
          category: p.category,
          price: String(p.price),
          stock: String(p.stock),
          status: p.status,
        });
        setLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err.response?.status === 404) setNotFound(true);
        else setLoadError(err.response?.data?.message ?? 'Không tải được sản phẩm');
        setLoading(false);
      });

    return () => controller.abort();
  }, [id, isEdit]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return; // đang gửi thì bỏ qua lần bấm tiếp

    const newErrors = validateProduct(form);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return; // có lỗi thì không gọi API

    const body = {
      name: form.name.trim(),
      sku: form.sku,
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/products/${id}`, body);
        showToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', body);
        showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if (status === 404) {
        setNotFound(true);
      } else if (data?.field) {
        // 400/409 có field, ví dụ sku trùng -> field-error-sku; dữ liệu đã nhập giữ nguyên
        setErrors({ [data.field]: data.message });
      } else {
        setErrors({ form: data?.message ?? 'Không lưu được, vui lòng thử lại' });
      }
      setSaving(false);
    }
  }

  if (loading) return <p data-testid="loading" className="muted">Đang tải...</p>;

  if (notFound) {
    return (
      <div className="error-box">
        <p>Không tìm thấy sản phẩm</p>
        <button type="button" onClick={() => navigate('/products')}>
          Về danh sách
        </button>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="error-box">
        <p>{loadError}</p>
        <button type="button" onClick={() => navigate('/products')}>
          Về danh sách
        </button>
      </div>
    );
  }

  return (
    <>
      <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>

      <form
        data-testid="product-form"
        className="product-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="field">
          <label htmlFor="name">Tên sản phẩm</label>
          <input id="name" name="name" value={form.name} onChange={handleChange} />
          <FieldError name="name" errors={errors} />
        </div>

        <div className="field">
          <label htmlFor="sku">SKU</label>
          <input
            id="sku"
            name="sku"
            value={form.sku}
            onChange={handleChange}
            placeholder="ABC-1234"
          />
          <FieldError name="sku" errors={errors} />
        </div>

        <div className="field">
          <label htmlFor="category">Danh mục</label>
          <select id="category" name="category" value={form.category} onChange={handleChange}>
            <option value="">-- Chọn danh mục --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <FieldError name="category" errors={errors} />
        </div>

        <div className="field">
          <label htmlFor="price">Giá (₫)</label>
          <input
            id="price"
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
          />
          <FieldError name="price" errors={errors} />
        </div>

        <div className="field">
          <label htmlFor="stock">Tồn kho</label>
          <input
            id="stock"
            name="stock"
            type="number"
            value={form.stock}
            onChange={handleChange}
          />
          <FieldError name="stock" errors={errors} />
        </div>

        <div className="field">
          <label htmlFor="status">Trạng thái</label>
          <select id="status" name="status" value={form.status} onChange={handleChange}>
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
          <FieldError name="status" errors={errors} />
        </div>

        {errors.form && <p className="field-error">{errors.form}</p>}

        <div className="form-actions">
          <button type="button" onClick={() => navigate('/products')}>
            Huỷ
          </button>
          <button type="submit" data-testid="submit-button" className="primary" disabled={saving}>
            {saving ? 'Đang lưu...' : 'Lưu'}
          </button>
        </div>
      </form>
    </>
  );
}
