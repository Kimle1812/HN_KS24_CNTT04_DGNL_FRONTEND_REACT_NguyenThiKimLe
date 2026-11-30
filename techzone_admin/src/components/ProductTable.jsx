import React from 'react'
import ProductRow from './ProductRow'

export default function ProductTable() {
  return (
    <div className='table-card'>
      <div className='table-wapper'>
        <table className="product-table ">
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
            <ProductRow></ProductRow>
          </tbody>
        </table>
      </div>
    </div>
  )
}
