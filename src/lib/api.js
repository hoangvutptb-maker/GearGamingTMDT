const API_BASE = import.meta.env.VITE_API_BASE || (import.meta.env.DEV ? 'http://localhost:3001' : '')

function getStoredToken() {
  return typeof window === 'undefined' ? '' : localStorage.getItem('gearmax_token') || ''
}

function handleUnauthorizedRequest() {
  if (typeof window === 'undefined') return
  localStorage.removeItem('gearmax_current_user')
  localStorage.removeItem('gearmax_token')
  window.dispatchEvent(new Event('gearmax:authentication-required'))
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  })

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    if (response.status === 401 && options.token) handleUnauthorizedRequest()
    throw new Error(payload.message || 'Request failed')
  }
  return payload
}

export async function getProducts() {
  const data = await request('/api/products', { token: getStoredToken() })
  return data.products || []
}

export async function getDashboard() {
  return request('/api/dashboard', { token: getStoredToken() })
}

export async function createProduct(payload) {
  return request('/api/products', { method: 'POST', body: JSON.stringify(payload), token: getStoredToken() })
}

export async function updateProduct(id, payload) {
  return request(`/api/products/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload), token: getStoredToken() })
}

export async function deleteProduct(id) {
  return request(`/api/products/${encodeURIComponent(id)}`, { method: 'DELETE', token: getStoredToken() })
}

export async function getAccounts() {
  const data = await request('/api/accounts', { token: getStoredToken() })
  return data.accounts || []
}

export async function createAccount(payload) {
  return request('/api/accounts', { method: 'POST', body: JSON.stringify(payload), token: getStoredToken() })
}

export async function updateAccount(id, payload) {
  return request(`/api/accounts/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload), token: getStoredToken() })
}

export async function deleteAccount(id) {
  return request(`/api/accounts/${encodeURIComponent(id)}`, { method: 'DELETE', token: getStoredToken() })
}

export async function registerUser(payload) {
  return request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) })
}

export async function loginUser(payload) {
  return request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) })
}

export async function getCurrentUser(token) {
  return request('/api/auth/me', { method: 'GET', token })
}

export async function saveCart(items) {
  const cartItems = items.map((item) => ({ productId: item.id, quantity: item.quantity }))
  return request('/api/cart', { method: 'POST', body: JSON.stringify({ items: cartItems }), token: getStoredToken() })
}

export async function getCart() {
  return request('/api/cart', { token: getStoredToken() })
}

export async function placeOrder(payload) {
  return request('/api/orders', { method: 'POST', body: JSON.stringify(payload), token: getStoredToken() })
}

export async function getOrders() {
  return request('/api/orders', { token: getStoredToken() })
}

export function subscribeToOrderUpdates(onUpdate) {
  const controller = new AbortController()
  let retryTimer

  const connect = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/orders/stream`, {
        headers: { Authorization: `Bearer ${getStoredToken()}` },
        signal: controller.signal,
      })
      if (!response.ok || !response.body) throw new Error('Không thể kết nối cập nhật đơn hàng.')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      while (!controller.signal.aborted) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const events = buffer.split('\n\n')
        buffer = events.pop() || ''
        for (const event of events) {
          if (event.includes('event: orders-changed')) onUpdate()
        }
      }
      if (!controller.signal.aborted) retryTimer = window.setTimeout(connect, 1500)
    } catch (error) {
      if (error.name !== 'AbortError') retryTimer = window.setTimeout(connect, 2500)
    }
  }

  void connect()
  return () => {
    controller.abort()
    window.clearTimeout(retryTimer)
  }
}

export async function updateOrderStatus(id, status) {
  return request(`/api/orders/${encodeURIComponent(id)}/status`, { method: 'PUT', body: JSON.stringify({ status }), token: getStoredToken() })
}

export async function cancelOrder(id) {
  return request(`/api/orders/${encodeURIComponent(id)}/cancel`, { method: 'POST', token: getStoredToken() })
}

export async function resolveOrderCancelRequest(id, decision) {
  return request(`/api/orders/${encodeURIComponent(id)}/cancel-request`, { method: 'PUT', body: JSON.stringify({ decision }), token: getStoredToken() })
}

export async function getVouchers() { const data = await request('/api/vouchers', { token: getStoredToken() }); return data.vouchers || [] }
export async function createVoucher(payload) { return request('/api/vouchers', { method: 'POST', body: JSON.stringify(payload), token: getStoredToken() }) }
export async function updateVoucher(id, payload) { return request(`/api/vouchers/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload), token: getStoredToken() }) }
export async function deleteVoucher(id) { return request(`/api/vouchers/${encodeURIComponent(id)}`, { method: 'DELETE', token: getStoredToken() }) }
export async function applyVoucher(payload) { return request('/api/vouchers/apply', { method: 'POST', body: JSON.stringify(payload), token: getStoredToken() }) }
export async function getTickets() { const data = await request('/api/tickets', { token: getStoredToken() }); return data.tickets || [] }
export async function createTicket(payload) { return request('/api/tickets', { method: 'POST', body: JSON.stringify(payload), token: getStoredToken() }) }
export async function updateTicket(id, payload) { return request(`/api/tickets/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload), token: getStoredToken() }) }
