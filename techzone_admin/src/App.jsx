// HOAN_THIEN: dựng bố cục trang và khai báo các route theo đề (Mục 4.1, 4.2, 4.3).
// Xoá đoạn return bên dưới khi bắt đầu làm bài.

import ProductTable from './components/ProductTable.jsx';
import sampleProducts, { categoryNames } from './data/sample.js';
export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand-name">TechZone Admin</span>
        </div>
      </header>

      <main className="page-container">
        <div className="page-header">
          <h1 className="page-title">Sản phẩm</h1>
          <button
            type="button"
            className="btn-add"
          >
            Thêm sản phẩm
          </button>
        </div>

        <ProductTable/>

      </main>
    </div>
  );
}
