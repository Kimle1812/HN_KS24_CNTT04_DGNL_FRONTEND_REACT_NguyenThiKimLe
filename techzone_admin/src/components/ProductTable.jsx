import React from 'react'
import ProductRow from './ProductRow'

export default function ProductTable({ products = [], categoryNames = {}, onEdit, onDelete }) {
  return (
    <div className='table-card'>
      <div className='table-wrapper'>
        <table data-testid="product-table" className="product-table ">
          <thead className="table-header">
            <tr>
              <th >Tên</th>
              <th >SKU</th>
              <th >Danh mục</th>
              <th >Giá</th>
              <th >Tồn kho</th>
              <th >Trạng thái</th>
              <th >Thao tác</th>
            </tr>
          </thead>
          <tbody >
            {products.map((p) => (
              <ProductRow
                key={p.id}
                product={p}
                categoryNames={categoryNames}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
