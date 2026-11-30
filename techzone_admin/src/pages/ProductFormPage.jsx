import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import { useApp } from '../context/AppContext.jsx';

const emptyForm = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

function validate(values) {
  const errs = {};
  const trimmedName = values.name.trim();
  if (!trimmedName || trimmedName.length < 3 || trimmedName.length > 100) {
    errs.name = 'Tên sản phẩm bắt buộc, từ 3 đến 100 ký tự';
  }
  const trimmedSku = values.sku.trim();
  if (!/^[A-Z]{4}-\d{3}$/.test(trimmedSku)) {
    errs.sku = 'SKU bắt buộc đúng định dạng ABCD-123 (4 chữ in hoa, gạch ngang, 3 chữ số)';
  }
  if (!values.category) {
    errs.category = 'Vui lòng chọn danh mục';
  }
  const priceNum = Number(values.price);
  if (values.price === '' || Number.isNaN(priceNum) || priceNum <= 0) {
    errs.price = 'Giá phải là số lớn hơn 0';
  }
  const stockNum = Number(values.stock);
  if (values.stock === '' || Number.isNaN(stockNum) || !Number.isInteger(stockNum) || stockNum < 0) {
    errs.stock = 'Tồn kho phải là số nguyên không âm';
  }
  return errs;
}

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useApp();

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    api
      .get(`/products/${id}`)
      .then((res) => {
        if (cancelled) return;
        const p = res.data;
        setForm({
          name: p.name ?? '',
          sku: p.sku ?? '',
          category: p.category ?? '',
          price: p.price != null ? String(p.price) : '',
          stock: p.stock != null ? String(p.stock) : '',
          status: p.status ?? 'active',
        });
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setErrors({ form: err.response?.data?.message || 'Không tải được sản phẩm' });
        }
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const errs = validate(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    setErrors({});

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status,
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if (status === 409) {
        setErrors((prev) => ({ ...prev, sku: data?.message || 'SKU đã tồn tại' }));
      } else if (status === 404) {
        setNotFound(true);
      } else if (status === 400 && data?.field) {
        setErrors((prev) => ({ ...prev, [data.field]: data.message }));
      } else {
        setErrors({ form: data?.message || 'Có lỗi xảy ra, vui lòng thử lại' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (notFound) {
    return <div className="empty-state">Không tìm thấy sản phẩm</div>;
  }

  if (loading) {
    return <div className="loading-state">Đang tải...</div>;
  }

  return (
    <div className="product-form-wrapper">
      <h1 className="page-title">{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>

      {errors.form && <div className="error-message"><p>{errors.form}</p></div>}

      <form data-testid="product-form" className="product-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="name">Tên sản phẩm</label>
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
          />
          {errors.name && <p data-testid="field-error-name" className="field-error">{errors.name}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="sku">SKU</label>
          <input
            id="sku"
            name="sku"
            type="text"
            value={form.sku}
            onChange={handleChange}
          />
          {errors.sku && <p data-testid="field-error-sku" className="field-error">{errors.sku}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="category">Danh mục</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {errors.category && <p data-testid="field-error-category" className="field-error">{errors.category}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="price">Giá</label>
          <input
            id="price"
            name="price"
            type="number"
            min="0"
            value={form.price}
            onChange={handleChange}
          />
          {errors.price && <p data-testid="field-error-price" className="field-error">{errors.price}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="stock">Tồn kho</label>
          <input
            id="stock"
            name="stock"
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={handleChange}
          />
          {errors.stock && <p data-testid="field-error-stock" className="field-error">{errors.stock}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="status">Trạng thái</label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="active">Đang kinh doanh</option>
            <option value="inactive">Ngừng kinh doanh</option>
          </select>
          {errors.status && <p data-testid="field-error-status" className="field-error">{errors.status}</p>}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-add" data-testid="submit-button" disabled={submitting}>
            Lưu
          </button>
          <button type="button" className="btn-cancel" onClick={() => navigate('/products')}>
            Huỷ
          </button>
        </div>
      </form>
    </div>
  );
}
