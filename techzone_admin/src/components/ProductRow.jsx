import React from 'react'

function formatVND(amount) {
    return new Intl.NumberFormat('vi-VN').format(Number(amount) || 0) + ' ₫';
}

export default function ProductRow({ product, categoryNames = {}, onEdit, onDelete }) {
    const isActive = product.status === 'active';
    const categoryLabel = categoryNames[product.category] ?? product.category;

    return (
        <tr data-testid="product-row" className="product-row">
            <td data-label="Tên">{product.name}</td>
            <td data-label="SKU">{product.sku}</td>
            <td data-label="Danh mục">{categoryLabel}</td>
            <td data-label="Giá">{formatVND(product.price)}</td>
            <td data-label="Tồn kho">
                {product.stock === 0 ? (
                    <span className="stock-out">Tạm hết</span>
                ) : (
                    product.stock
                )}
            </td>
            <td data-label="Trạng thái">
        <span
            data-testid="product-status"
            className={`status-badge ${isActive ? 'status-active' : 'status-inactive'}`}
        >
          {isActive ? 'Đang kinh doanh' : 'Ngừng kinh doanh'}
        </span>
            </td>
            <td data-label="Thao tác" className="actions-cell">
                <button
                    type="button"
                    data-testid="edit-button"
                    onClick={() => onEdit?.(product)}
                >
                    Sửa
                </button>
                <button
                    type="button"
                    data-testid="delete-button"
                    onClick={() => onDelete?.(product)}
                >
                    Xoá
                </button>
            </td>
        </tr>
    );
}
