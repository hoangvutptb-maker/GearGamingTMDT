export const ORDER_STATUS_OPTIONS = [
  { value: 'pending', label: 'Chờ xử lý' },
  { value: 'processing', label: 'Đang xử lý' },
  { value: 'shipping', label: 'Đang giao' },
  { value: 'completed', label: 'Hoàn thành' },
  { value: 'cancelled', label: 'Đã hủy' },
]

const ORDER_STATUS_INFO = Object.fromEntries(ORDER_STATUS_OPTIONS.map((option) => [option.value, {
  label: option.label,
  color: {
    pending: '#FFC107',
    processing: '#0DD3FF',
    shipping: '#8B5CF6',
    completed: '#1ECC71',
    cancelled: '#FF5252',
  }[option.value],
}]))

export const getOrderStatusInfo = (status) => ORDER_STATUS_INFO[status] || { label: 'Không xác định', color: '#999' }

export const normalizeOrderSearchText = (value) => String(value || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/đ/g, 'd')
  .toLowerCase()
  .trim()

export const parseOrderAmount = (value) => {
  const numericValue = Number(value)
  if (Number.isFinite(numericValue)) return numericValue
  return Number(String(value || '').replace(/[^\d]/g, '')) || 0
}

export const getOrderLineTotal = (item) => Number.isSafeInteger(item?.subtotal)
  ? item.subtotal
  : parseOrderAmount(item?.price) * Number(item?.quantity || 0)

export const getOrderSubtotal = (items) => Array.isArray(items)
  ? items.reduce((total, item) => total + getOrderLineTotal(item), 0)
  : 0

const ORDER_TIMELINE_STEPS = [
  { value: 'pending', label: 'Đã tạo đơn' },
  { value: 'processing', label: 'Đang xử lý' },
  { value: 'shipping', label: 'Đang giao' },
  { value: 'completed', label: 'Hoàn thành' },
]

export const getOrderTimeline = (status) => {
  if (status === 'cancelled') {
    return [
      ...ORDER_TIMELINE_STEPS.slice(0, 2).map((step) => ({ ...step, state: 'completed' })),
      { value: 'cancelled', label: 'Đã hủy', state: 'cancelled' },
    ]
  }

  const currentIndex = ORDER_TIMELINE_STEPS.findIndex((step) => step.value === status)
  return ORDER_TIMELINE_STEPS.map((step, index) => ({
    ...step,
    state: index < currentIndex ? 'completed' : index === currentIndex ? 'current' : 'upcoming',
  }))
}

export const getOrderTime = (order) => {
  const value = Date.parse(order?.createdAt)
  return Number.isNaN(value) ? 0 : value
}

export const formatOrderAmount = (value, { currency = false } = {}) => {
  const amount = parseOrderAmount(value)
  return currency
    ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(amount)
    : amount.toLocaleString('vi-VN')
}

export const formatOrderDate = (value, { withTime = false } = {}) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Không xác định'
  return withTime
    ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(date)
    : date.toLocaleDateString('vi-VN')
}
