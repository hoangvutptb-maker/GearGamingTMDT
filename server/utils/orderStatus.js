export const ORDER_STATUSES = ['pending', 'processing', 'shipping', 'completed', 'cancelled']

export const isOrderStatus = (status) => ORDER_STATUSES.includes(status)
