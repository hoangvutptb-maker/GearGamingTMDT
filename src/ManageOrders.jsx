import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { getOrders, resolveOrderCancelRequest, subscribeToOrderUpdates, updateOrderStatus } from './lib/api'
import {
  formatOrderAmount,
  formatOrderDate,
  getOrderStatusInfo,
  getOrderLineTotal,
  getOrderSubtotal,
  getOrderTime,
  getOrderTimeline,
  normalizeOrderSearchText,
  ORDER_STATUS_OPTIONS,
  parseOrderAmount,
} from './utils/orderUtils'

/**
 * ManageOrders - Trang quản lý đơn hàng.
 * Dữ liệu luôn được lấy từ API thay vì danh sách mock cục bộ.
 */
export default function ManageOrders() {
  const [orders, setOrders] = useState([])
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [updatingOrderId, setUpdatingOrderId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState('newest')
  const [copyMessage, setCopyMessage] = useState('')
  const isMounted = useRef(true)

  const loadOrders = useCallback(async () => {
    try {
      const response = await getOrders()
      const nextOrders = response.orders || []
      if (isMounted.current) setOrders(nextOrders)
      return nextOrders
    } catch (error) {
      console.error('Không thể tải danh sách đơn hàng:', error)
      if (isMounted.current) setOrders([])
      return []
    }
  }, [])

  useEffect(() => {
    isMounted.current = true
    void Promise.resolve().then(loadOrders)
    const unsubscribe = subscribeToOrderUpdates(() => { void loadOrders() })
    const fallbackTimer = window.setInterval(loadOrders, 30000)
    window.addEventListener('focus', loadOrders)

    return () => {
      isMounted.current = false
      unsubscribe()
      window.clearInterval(fallbackTimer)
      window.removeEventListener('focus', loadOrders)
    }
  }, [loadOrders])

  const handleStatusChange = async (id, status) => {
    try {
      setUpdatingOrderId(id)
      await updateOrderStatus(id, status)
      const nextOrders = await loadOrders()
      setSelectedOrder((current) => current?.id === id ? nextOrders.find((order) => order.id === id) || current : current)
    } catch (error) {
      alert(error.message)
    } finally {
      setUpdatingOrderId(null)
    }
  }

  const handleCancelRequest = async (id, decision) => {
    try {
      setUpdatingOrderId(id)
      await resolveOrderCancelRequest(id, decision)
      const nextOrders = await loadOrders()
      setSelectedOrder((current) => current?.id === id ? nextOrders.find((order) => order.id === id) || null : current)
    } catch (error) {
      alert(error.message)
    } finally {
      setUpdatingOrderId(null)
    }
  }

  const handleCopyOrderId = async (id) => {
    try {
      await navigator.clipboard.writeText(id)
      setCopyMessage('Đã sao chép mã đơn.')
    } catch {
      setCopyMessage('Không thể sao chép mã đơn.')
    }
  }

  const visibleOrders = useMemo(() => {
    const query = normalizeOrderSearchText(searchTerm)
    const matchesSearch = (order) => !query || [order.id, order.fullname, order.email, order.phone]
      .some((value) => normalizeOrderSearchText(value).includes(query))
    const matchesStatus = (order) => statusFilter === 'all' || order.status === statusFilter
    const ordered = orders
      .map((order, index) => ({ order, index }))
      .filter(({ order }) => matchesSearch(order) && matchesStatus(order))

    ordered.sort((left, right) => {
      const leftTotal = parseOrderAmount(left.order.total)
      const rightTotal = parseOrderAmount(right.order.total)
      const comparison = sortOrder === 'oldest'
        ? getOrderTime(left.order) - getOrderTime(right.order)
        : sortOrder === 'total-desc'
          ? rightTotal - leftTotal
          : sortOrder === 'total-asc'
            ? leftTotal - rightTotal
            : getOrderTime(right.order) - getOrderTime(left.order)
      return comparison || left.index - right.index
    })

    return ordered.map(({ order }) => order)
  }, [orders, searchTerm, statusFilter, sortOrder])

  const selectedOrderSubtotal = getOrderSubtotal(selectedOrder?.items)
  const selectedOrderShipping = 0
  const selectedOrderTotal = parseOrderAmount(selectedOrder?.total)
  const selectedOrderTimeline = getOrderTimeline(selectedOrder?.status)

  return (
    <div className="manage-orders">
      <div className="orders-header">
        <h2>Quản lý đơn hàng</h2>
        <p>
          Tổng số đơn: <strong>{orders.length}</strong>
        </p>
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Tìm mã đơn, khách hàng, email, số điện thoại"
          aria-label="Tìm kiếm đơn hàng"
        />
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Lọc trạng thái đơn hàng">
          <option value="all">Tất cả trạng thái</option>
          {ORDER_STATUS_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} aria-label="Sắp xếp đơn hàng">
          <option value="newest">Đơn mới nhất</option>
          <option value="oldest">Đơn cũ nhất</option>
          <option value="total-desc">Giá trị đơn cao nhất</option>
          <option value="total-asc">Giá trị đơn thấp nhất</option>
        </select>
      </div>

      <div className="orders-table-wrapper">
        <table className="orders-table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Tên khách hàng</th>
              <th>Ngày đặt</th>
              <th>Tổng tiền (VNĐ)</th>
              <th>Trạng thái</th>
              <th>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {visibleOrders.map((order) => {
              const statusInfo = getOrderStatusInfo(order.status)
              return (
                <tr key={order.id}>
                  <td className="order-id">
                    <button
                      className="link-btn"
                      onClick={() => { setSelectedOrder(order); setCopyMessage('') }}
                      type="button"
                    >
                      {order.id}
                    </button>
                  </td>
                  <td>{order.fullname}</td>
                  <td>{formatOrderDate(order.createdAt)}</td>
                  <td className="order-amount">{formatOrderAmount(order.total)}đ</td>
                  <td>
                    <div className="status-dropdown">
                      <span className="status-badge" style={{ backgroundColor: statusInfo.color }}>
                        {statusInfo.label}
                      </span>
                      <select
                        value={order.status}
                        onChange={(event) => { void handleStatusChange(order.id, event.target.value) }}
                        disabled={updatingOrderId === order.id}
                        aria-label={`Cập nhật trạng thái đơn ${order.id}`}
                      >
                        {ORDER_STATUS_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    </div>
                  </td>
                  <td>
                    {order.cancelRequested && <div className="cancel-request-note">Khách yêu cầu hủy</div>}
                    <button
                      className="btn-view"
                      onClick={() => { setSelectedOrder(order); setCopyMessage('') }}
                      type="button"
                    >
                      Xem chi tiết
                    </button>
                    {order.cancelRequested && (
                      <div className="cancel-request-actions">
                        <button type="button" disabled={updatingOrderId === order.id} onClick={() => { void handleCancelRequest(order.id, 'approve') }}>Xác nhận hủy</button>
                        <button type="button" disabled={updatingOrderId === order.id} onClick={() => { void handleCancelRequest(order.id, 'reject') }}>Từ chối</button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
            {visibleOrders.length === 0 && (
              <tr>
                <td colSpan="6">Không tìm thấy đơn hàng phù hợp.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="modal-content modal-lg" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <h3>Chi tiết đơn hàng {selectedOrder.id}</h3>
              <button
                className="modal-close"
                onClick={() => setSelectedOrder(null)}
                type="button"
              >
                <X size={20} />
              </button>
            </div>

            <div className="order-details">
              {selectedOrder.cancelRequested && (
                <div className="cancel-request-alert">
                  <strong>Khách yêu cầu hủy</strong>
                  <span>Yêu cầu này cần được admin hoặc staff xác nhận.</span>
                  <div className="cancel-request-actions">
                    <button type="button" disabled={updatingOrderId === selectedOrder.id} onClick={() => { void handleCancelRequest(selectedOrder.id, 'approve') }}>Xác nhận hủy</button>
                    <button type="button" disabled={updatingOrderId === selectedOrder.id} onClick={() => { void handleCancelRequest(selectedOrder.id, 'reject') }}>Từ chối yêu cầu</button>
                  </div>
                </div>
              )}
              <div className="details-section">
                <h4>Thông tin giao hàng</h4>
                <div className="details-grid">
                  <div>
                    <span className="label">Tên khách hàng:</span>
                    <p>{selectedOrder.fullname}</p>
                  </div>
                  <div>
                    <span className="label">Mã đơn:</span>
                    <p>{selectedOrder.id}</p>
                  </div>
                  <div>
                    <span className="label">Số điện thoại:</span>
                    <p>{selectedOrder.phone}</p>
                  </div>
                  <div>
                    <span className="label">Email:</span>
                    <p>{selectedOrder.email || 'Không có email'}</p>
                  </div>
                  <div>
                    <span className="label">Ngày đặt:</span>
                    <p>{formatOrderDate(selectedOrder.createdAt)}</p>
                  </div>
                  <div className="full-width">
                    <span className="label">Địa chỉ:</span>
                    <p>{selectedOrder.address}</p>
                  </div>
                </div>
              </div>

              <div className="details-section">
                <h4>Danh sách sản phẩm</h4>
                <table className="items-table">
                  <thead>
                    <tr>
                      <th>Sản phẩm</th>
                      <th>Số lượng</th>
                      <th>Giá (VNĐ)</th>
                      <th>Thành tiền (VNĐ)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedOrder.items || []).map((item, index) => {
                      const unitPrice = parseOrderAmount(item.price)
                      const itemTotal = getOrderLineTotal(item)
                      return (
                        <tr key={`${item.productId ?? item.id ?? item.name}-${index}`}>
                          <td>{item.name}</td>
                          <td className="text-center">{item.quantity}</td>
                          <td className="text-right">{formatOrderAmount(unitPrice)}đ</td>
                          <td className="text-right">
                            <strong>{formatOrderAmount(itemTotal)}đ</strong>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <div className="details-section">
                <div className="summary-row">
                  <span>Tạm tính:</span>
                  <strong>{formatOrderAmount(selectedOrderSubtotal)}đ</strong>
                </div>
                <div className="summary-row">
                  <span>Phí vận chuyển:</span>
                  <strong>{formatOrderAmount(selectedOrderShipping)}đ</strong>
                </div>
                <div className="summary-row">
                  <span>Tổng tiền:</span>
                  <strong>{formatOrderAmount(selectedOrderTotal)}đ</strong>
                </div>
                <div className="summary-row">
                  <span>Phương thức thanh toán:</span>
                  <strong>{selectedOrder.paymentMethod === 'cod' ? 'Thanh toán khi nhận hàng (COD)' : selectedOrder.paymentMethod}</strong>
                </div>
                <div className="summary-row">
                  <span>Trạng thái:</span>
                  <span
                    className="status-badge-large"
                    style={{ backgroundColor: getOrderStatusInfo(selectedOrder.status).color }}
                  >
                    {getOrderStatusInfo(selectedOrder.status).label}
                  </span>
                </div>
              </div>

              <div className="details-section">
                <h4>Tiến trình xử lý</h4>
                <ol>
                  {selectedOrderTimeline.map((step) => (
                    <li key={step.value}>
                      {step.state === 'completed' ? '✓' : step.state === 'cancelled' ? '✕' : '○'} {step.label}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn-close" onClick={() => { void handleCopyOrderId(selectedOrder.id) }}>
                Copy mã đơn
              </button>
              <button type="button" className="btn-close" onClick={() => window.print()}>
                In hóa đơn
              </button>
              <button
                className="btn-close"
                onClick={() => setSelectedOrder(null)}
                type="button"
              >
                Đóng
              </button>
              {copyMessage && <span role="status">{copyMessage}</span>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
