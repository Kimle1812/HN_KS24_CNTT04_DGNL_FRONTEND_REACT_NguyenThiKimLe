import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import { useApp } from '../context/AppContext.jsx';

export default function ProductListPage() {
  const navigate = useNavigate();
  const { showToast } = useApp();

  const [products, setProducts] = useState([]);
  const [categoryNames, setCategoryNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/products', { params: { page: 1, limit: 12 } });
      setProducts(res.data?.data ?? []);
    } catch (err) {
      setError(err.response?.data?.message || 'Không tải được danh sách sản phẩm');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
    api
      .get('/categories')
      .then((res) => {
        const map = {};
        (res.data ?? []).forEach((c) => {
          map[c.id] = c.name;
        });
        setCategoryNames(map);
      })
      .catch(() => {});
  }, [fetchProducts]);

  const handleConfirmDelete = async () => {
    if (!deletingProduct || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deletingProduct.id}`);
      setProducts((prev) => prev.filter((p) => p.id !== deletingProduct.id));
      setDeletingProduct(null);
      showToast('Đã xoá sản phẩm');
    } catch (err) {
      setDeletingProduct(null);
      showToast(err.response?.data?.message || 'Xoá sản phẩm thất bại');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Sản phẩm</h1>
        <button
          type="button"
          className="btn-add"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      {loading && <div className="loading-state">Đang tải...</div>}

      {!loading && error && (
        <div className="error-message">
          <p>{error}</p>
          <button
            type="button"
            className="btn-add"
            data-testid="retry-button"
            onClick={fetchProducts}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="empty-state">Chưa có sản phẩm nào</div>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          categoryNames={categoryNames}
          onEdit={(product) => navigate(`/products/${product.id}/edit`)}
          onDelete={(product) => setDeletingProduct(product)}
        />
      )}

      {deletingProduct && (
        <div className="modal-backdrop">
          <div data-testid="confirm-dialog" className="confirm-dialog">
            <p>Bạn có chắc muốn xoá sản phẩm "{deletingProduct.name}"?</p>
            <div className="confirm-actions">
              <button
                type="button"
                data-testid="confirm-no"
                onClick={() => setDeletingProduct(null)}
                disabled={deleting}
              >
                Huỷ
              </button>
              <button
                type="button"
                data-testid="confirm-yes"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                Đồng ý
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
