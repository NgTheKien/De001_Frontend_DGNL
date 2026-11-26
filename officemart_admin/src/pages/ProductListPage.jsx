import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';

export default function ProductListPage() {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [reloadKey, setReloadKey] = useState(0); // tăng lên 1 = gọi lại API

    useEffect(() => {
        async function load() {
            setLoading(true);
            setError('');
            try {
                const res = await api.get('/products', { params: { page: 1, limit: 10 } });
                setProducts(res.data.data); // API trả về { data, total }
            } catch (err) {
                setError(err.response?.data?.message ?? 'Không tải được danh sách');
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [reloadKey]);

    return (
        <>
            <div className="toolbar">
                <h1>Sản phẩm</h1>
                <button
                    type="button"
                    data-testid="add-button"
                    onClick={() => navigate('/products/new')}
                >
                    Thêm sản phẩm
                </button>
            </div>

            {loading && <p data-testid="loading">Đang tải...</p>}

            {!loading && error && (
                <div data-testid="error-message" className="error-box">
                    <p>{error}</p>
                    <button
                        type="button"
                        data-testid="retry-button"
                        onClick={() => setReloadKey((k) => k + 1)}
                    >
                        Thử lại
                    </button>
                </div>
            )}

            {!loading && !error && products.length === 0 && (
                <p data-testid="empty-state">Chưa có sản phẩm nào.</p>
            )}

            {!loading && !error && products.length > 0 && (
                <ProductTable products={products} />
            )}
        </>
    );
}