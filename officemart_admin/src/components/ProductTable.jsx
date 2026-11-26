import ProductRow from './ProductRow.jsx';

export default function ProductTable({ products }) {
    return (
        <table data-testid="product-table" className="product-table">
            <thead>
            <tr>
                <th>Tên</th>
                <th>SKU</th>
                <th>Danh mục</th>
                <th>Giá</th>
                <th>Tồn kho</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
            </tr>
            </thead>
            <tbody>
            {products.map((p) => (
                <ProductRow key={p.id} product={p} />
            ))}
            </tbody>
        </table>
    );
}