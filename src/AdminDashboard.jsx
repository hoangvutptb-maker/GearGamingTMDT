import { useEffect, useState } from 'react'
import { TrendingUp, ShoppingCart, Box, Users } from 'lucide-react'
import { getDashboard } from './lib/api'
import { formatOrderAmount, formatOrderDate, getOrderStatusInfo } from './utils/orderUtils'

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null)

  useEffect(() => {
    let isCurrent = true

    const loadDashboard = () => {
      getDashboard()
        .then((data) => {
          if (isCurrent) setDashboard(data)
        })
        .catch((error) => console.error('Không thể tải Dashboard:', error))
    }

    loadDashboard()
    window.addEventListener('focus', loadDashboard)

    return () => {
      isCurrent = false
      window.removeEventListener('focus', loadDashboard)
    }
  }, [])

  const statistics = dashboard?.statistics || {
    revenue: 0,
    orders: 0,
    products: 0,
    customers: 0,
  }
  const recentOrders = dashboard?.recentOrders || []
  const orderStatus = dashboard?.status || {
    pending: 0,
    processing: 0,
    shipping: 0,
    completed: 0,
    cancelled: 0,
  }
  const statCards = [
    {
      title: 'Tổng doanh thu',
      value: formatOrderAmount(statistics.revenue, { currency: true }),
      icon: TrendingUp,
      color: 'green',
    },
    {
      title: 'Tổng đơn',
      value: statistics.orders,
      unit: 'đơn hàng',
      icon: ShoppingCart,
      color: 'yellow',
    },
    {
      title: 'Chờ xử lý',
      value: orderStatus.pending || 0,
      unit: 'đơn hàng',
      icon: ShoppingCart,
      color: 'yellow',
    },
    {
      title: 'Đang xử lý',
      value: orderStatus.processing || 0,
      unit: 'đơn hàng',
      icon: ShoppingCart,
      color: 'blue',
    },
    {
      title: 'Đang giao',
      value: orderStatus.shipping || 0,
      unit: 'đơn hàng',
      icon: ShoppingCart,
      color: 'blue',
    },
    {
      title: 'Hoàn thành',
      value: orderStatus.completed || 0,
      unit: 'đơn hàng',
      icon: ShoppingCart,
      color: 'green',
    },
    {
      title: 'Đã hủy',
      value: orderStatus.cancelled || 0,
      unit: 'đơn hàng',
      icon: ShoppingCart,
      color: 'red',
    },
    {
      title: 'Sản phẩm đang bán',
      value: statistics.products,
      unit: 'sản phẩm',
      icon: Box,
      color: 'blue',
    },
    {
      title: 'Khách hàng đăng ký',
      value: statistics.customers,
      unit: 'người',
      icon: Users,
      color: 'red',
    },
  ]

  return (
    <div className="admin-dashboard">
      <div className="stats-grid">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.title} className={`stat-card stat-${card.color}`}>
              <div className="stat-icon">
                <Icon size={28} />
              </div>
              <div className="stat-body">
                <p className="stat-label">{card.title}</p>
                <h3 className="stat-value">{card.value}</h3>
                {card.unit && <small className="stat-unit">{card.unit}</small>}
              </div>
            </div>
          )
        })}
      </div>

      <div className="recent-orders">
        <div className="section-header">
          <h2>Đơn hàng mới nhất</h2>
          <a href="#orders">Xem tất cả →</a>
        </div>
        <table className="orders-table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Thời gian</th>
              <th>Tổng tiền</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {recentOrders.map((order) => {
              const statusInfo = getOrderStatusInfo(order.status)
              return (
                <tr key={order.id}>
                  <td className="order-id">{order.id}</td>
                  <td>{order.fullname}</td>
                  <td className="order-time">{formatOrderDate(order.createdAt, { withTime: true })}</td>
                  <td className="order-amount">{formatOrderAmount(order.total, { currency: true })}</td>
                  <td>
                    <span
                      className="status-badge"
                      style={{ backgroundColor: statusInfo.color }}
                    >
                      {statusInfo.label}
                    </span>
                  </td>
                </tr>
              )
            })}
            {recentOrders.length === 0 && (
              <tr>
                <td colSpan="5">Chưa có đơn hàng.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
