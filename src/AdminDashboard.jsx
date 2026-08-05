import { useEffect, useState } from 'react'
import { TrendingUp, ShoppingCart, Box, Users } from 'lucide-react'
import { getDashboard } from './lib/api'
import { formatOrderAmount, formatOrderDate, getOrderStatusInfo } from './utils/orderUtils'

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null)
  const [chartMode, setChartMode] = useState('day')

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
  const chartData = dashboard?.charts?.[chartMode] || []
  const chartMax = Math.max(1, ...chartData.map((item) => item.revenue))
  const chartPoints = chartData.map((item, index) => ({
    ...item,
    x: chartData.length === 1 ? 500 : 30 + index * (940 / Math.max(1, chartData.length - 1)),
    y: 28 + (1 - item.revenue / chartMax) * 154,
  }))
  const chartLine = chartPoints.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')
  const chartArea = chartPoints.length ? `${chartLine} L ${chartPoints.at(-1).x} 188 L ${chartPoints[0].x} 188 Z` : ''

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

      <section className="dashboard-chart-card">
        <div className="section-header">
          <div><h2>Doanh thu & đơn hàng</h2><p>Theo dõi xu hướng bán hàng theo từng giai đoạn.</p></div>
          <div className="chart-tabs">
            {[['day', 'Ngày'], ['week', 'Tuần'], ['month', 'Tháng']].map(([value, label]) => <button key={value} className={chartMode === value ? 'active' : ''} onClick={() => setChartMode(value)}>{label}</button>)}
          </div>
        </div>
        <div className="sales-chart stock-chart">
          {chartPoints.length > 0 ? <svg viewBox="0 0 1000 230" role="img" aria-label="Biểu đồ xu hướng doanh thu">
            <defs><linearGradient id="revenueArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0aa8f2" stopOpacity=".34" /><stop offset="100%" stopColor="#0aa8f2" stopOpacity=".02" /></linearGradient></defs>
            {[28, 68, 108, 148, 188].map((y) => <line key={y} className="stock-grid-line" x1="30" x2="970" y1={y} y2={y} />)}
            <path className="stock-area" d={chartArea} />
            <path className="stock-line" d={chartLine} />
            {chartPoints.map((point) => <g className="stock-point" key={point.label}>
              <title>{`${point.orders} đơn · ${formatOrderAmount(point.revenue, { currency: true })}`}</title>
              <line className="stock-guide" x1={point.x} x2={point.x} y1={point.y} y2="188" />
              <circle cx={point.x} cy={point.y} r="5" />
              <text className="stock-order-label" x={point.x} y={Math.max(16, point.y - 12)} textAnchor="middle">{point.orders} đơn</text>
              <text className="stock-axis-label" x={point.x} y="215" textAnchor="middle">{point.label}</text>
            </g>)}
          </svg> : <div className="stock-chart-empty">Chưa có dữ liệu doanh thu.</div>}
        </div>
      </section>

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
