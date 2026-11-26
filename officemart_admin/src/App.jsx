// HOAN_THIEN: dựng bố cục trang và khai báo các route theo đề (Mục 4.1, 4.2, 4.3).
import { Routes, Route, Navigate } from 'react-router-dom';
import ProductListPage from './pages/ProductListPage.jsx';
import './App.css';

export default function App() {
  return (
      <>
        <header className="app-header">OfficeMart Admin</header>
        <main className="container">
          <Routes>
            <Route path="/" element={<Navigate to="/products" replace />} />
            <Route path="/products" element={<ProductListPage />} />
          </Routes>
        </main>
      </>
  );
}