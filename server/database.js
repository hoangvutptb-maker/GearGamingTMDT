import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mysql from 'mysql2/promise'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbPath = path.join(__dirname, 'data.json')
let dbCache = null
let mysqlPool = null

const defaultProducts = [
  { id: 1, name: 'Màn hình ViewSonic VX2528 25" IPS 180Hz', price: '2.590.000đ', oldPrice: '3.790.000đ', sale: '-32%', image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=88', stock: 10 },
  { id: 2, name: 'Bàn phím cơ AKKO 5075B Plus Blue Ocean', price: '1.690.000đ', oldPrice: '2.190.000đ', sale: '-23%', image: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=900&q=88', stock: 10 },
  { id: 3, name: 'Chuột Logitech G Pro X Superlight 2', price: '3.190.000đ', oldPrice: '3.990.000đ', sale: '-20%', image: 'https://images.unsplash.com/photo-1629429407759-01cd3d7cfb38?auto=format&fit=crop&w=900&q=88', stock: 10 },
  { id: 4, name: 'Tai nghe HyperX Cloud III Wireless', price: '2.890.000đ', oldPrice: '3.590.000đ', sale: '-19%', image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=900&q=88', stock: 10 },
]

function isMysqlConfigured() {
  return Boolean(process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME)
}

function getMysqlPool() {
  if (!mysqlPool) {
    mysqlPool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME,
      charset: 'utf8mb4',
      waitForConnections: true,
      connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 5),
      queueLimit: 0,
      enableKeepAlive: true,
      ...(process.env.DB_SSL === 'true' ? { ssl: { rejectUnauthorized: false } } : {}),
    })
  }
  return mysqlPool
}

function parseJson(value, fallback = {}) {
  if (value === null || value === undefined || value === '') return fallback
  if (typeof value === 'object') return value
  try { return JSON.parse(value) } catch { return fallback }
}

function validateDatabase(data) {
  const requiredCollections = ['users', 'carts', 'orders', 'products']
  if (!data || typeof data !== 'object' || Array.isArray(data) || requiredCollections.some((key) => !Array.isArray(data[key]))) throw new Error('Invalid database structure')
  if (!Array.isArray(data.vouchers)) data.vouchers = []
  if (!Array.isArray(data.tickets)) data.tickets = []
  return data
}

async function ensureJsonDb() {
  if (!existsSync(dbPath)) {
    await mkdir(__dirname, { recursive: true })
    const initial = { users: [{ id: 'admin-1', fullname: 'Admin Gearmax', phone: '0123456789', email: 'admin@gearmax.com', password: 'admin123', role: 'admin', status: 'active' }, { id: 'staff-1', fullname: 'Staff Gearmax', phone: '0123456790', email: 'staff@gearmax.com', password: 'staff123', role: 'staff', status: 'active' }], carts: [], orders: [], products: defaultProducts, vouchers: [], tickets: [] }
    await writeFile(dbPath, JSON.stringify(initial, null, 2))
    return initial
  }
  const content = await readFile(dbPath, 'utf8')
  return validateDatabase(JSON.parse(content.replace(/^\uFEFF/, '')))
}

async function loadMysqlDb() {
  const pool = getMysqlPool()
  const [usersResult, productsResult, cartsResult, cartItemsResult, ordersResult, orderItemsResult, vouchersResult, ticketsResult, messagesResult] = await Promise.all([
    pool.query('SELECT id, fullname, phone, email, password, role, status FROM users ORDER BY created_at, id'),
    pool.query('SELECT * FROM products ORDER BY id'),
    pool.query('SELECT user_id FROM carts'),
    pool.query('SELECT user_id, product_id, quantity FROM cart_items ORDER BY user_id, product_id'),
    pool.query('SELECT * FROM orders ORDER BY created_at'),
    pool.query('SELECT * FROM order_items ORDER BY id'),
    pool.query('SELECT * FROM vouchers ORDER BY created_at'),
    pool.query('SELECT * FROM tickets ORDER BY created_at'),
    pool.query('SELECT * FROM ticket_messages ORDER BY id'),
  ])
  const users = usersResult[0].map((row) => ({ id: row.id, fullname: row.fullname, phone: row.phone || '', email: row.email, password: row.password, role: row.role, status: row.status }))
  const products = productsResult[0].map((row) => ({ id: Number(row.id), name: row.name, category: row.category || '', price: row.price, ...(row.old_price ? { oldPrice: row.old_price } : {}), ...(row.sale ? { sale: row.sale } : {}), image: row.image || '', stock: Number(row.stock), status: row.status, featured: Boolean(row.featured), isNew: Boolean(row.is_new), flashSale: Boolean(row.flash_sale), specs: parseJson(row.specs_json) }))
  const cartItemsByUser = new Map()
  for (const row of cartItemsResult[0]) {
    const items = cartItemsByUser.get(row.user_id) || []
    items.push({ productId: Number(row.product_id), quantity: Number(row.quantity) })
    cartItemsByUser.set(row.user_id, items)
  }
  const carts = cartsResult[0].map((row) => ({ userId: row.user_id, items: cartItemsByUser.get(row.user_id) || [] }))
  const orderItemsByOrder = new Map()
  for (const row of orderItemsResult[0]) {
    const items = orderItemsByOrder.get(row.order_id) || []
    items.push({ ...(row.product_id === null ? {} : { productId: Number(row.product_id) }), name: row.name, price: row.price, ...(row.old_price ? { oldPrice: row.old_price } : {}), ...(row.sale ? { sale: row.sale } : {}), ...(row.image ? { image: row.image } : {}), quantity: Number(row.quantity), subtotal: Number(row.subtotal) })
    orderItemsByOrder.set(row.order_id, items)
  }
  const orders = ordersResult[0].map((row) => ({ id: row.id, userId: row.user_id, fullname: row.fullname, phone: row.phone || '', address: row.address || '', paymentMethod: row.payment_method, ...(row.payment_json ? { payment: parseJson(row.payment_json, null) } : {}), items: orderItemsByOrder.get(row.id) || [], total: Number(row.total), createdAt: row.created_at, status: row.status, ...(row.cancel_requested ? { cancelRequested: true } : {}), ...(row.cancel_requested_at ? { cancelRequestedAt: row.cancel_requested_at } : {}), ...(row.cancel_request_rejected_at ? { cancelRequestRejectedAt: row.cancel_request_rejected_at } : {}), ...(row.cancelled_at ? { cancelledAt: row.cancelled_at } : {}), ...(row.cancelled_by ? { cancelledBy: row.cancelled_by } : {}) }))
  const vouchers = vouchersResult[0].map((row) => ({ id: row.id, code: row.code, type: row.type, value: Number(row.value), minOrder: Number(row.min_order), maxDiscount: Number(row.max_discount), usageLimit: Number(row.usage_limit), used: Number(row.used), startAt: row.start_at || '', endAt: row.end_at || '', active: Boolean(row.active), createdAt: row.created_at }))
  const messagesByTicket = new Map()
  for (const row of messagesResult[0]) {
    const messages = messagesByTicket.get(row.ticket_id) || []
    messages.push({ senderId: row.sender_id, senderRole: row.sender_role, senderName: row.sender_name, content: row.content, createdAt: row.created_at })
    messagesByTicket.set(row.ticket_id, messages)
  }
  const tickets = ticketsResult[0].map((row) => ({ id: row.id, code: row.code, userId: row.user_id, customer: row.customer, email: row.email || '', phone: row.phone || '', subject: row.subject, status: row.status, messages: messagesByTicket.get(row.id) || [], createdAt: row.created_at, updatedAt: row.updated_at }))
  return validateDatabase({ users, carts, orders, products, vouchers, tickets })
}

async function saveMysqlDb(data) {
  const validData = validateDatabase(data)
  const pool = getMysqlPool()
  const connection = await pool.getConnection()
  const userIds = new Set(validData.users.map((user) => user.id))
  const productIds = new Set(validData.products.map((product) => product.id))
  try {
    await connection.beginTransaction()
    for (const table of ['ticket_messages', 'tickets', 'order_items', 'orders', 'cart_items', 'carts', 'vouchers', 'products', 'users']) await connection.query(`DELETE FROM \`${table}\``)
    for (const user of validData.users) await connection.execute('INSERT INTO users (id, fullname, phone, email, password, role, status) VALUES (?, ?, ?, ?, ?, ?, ?)', [user.id, user.fullname, user.phone || '', user.email, user.password, user.role, user.status || 'active'])
    for (const product of validData.products) await connection.execute('INSERT INTO products (id, name, category, price, old_price, sale, image, stock, status, featured, is_new, flash_sale, specs_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [product.id, product.name, product.category || '', product.price, product.oldPrice || null, product.sale || null, product.image || null, product.stock, product.status === 'hidden' ? 'hidden' : 'active', product.featured ? 1 : 0, product.isNew ? 1 : 0, product.flashSale ? 1 : 0, JSON.stringify(product.specs || {})])
    for (const cart of validData.carts) {
      if (!userIds.has(cart.userId)) continue
      await connection.execute('INSERT INTO carts (user_id) VALUES (?)', [cart.userId])
      for (const item of cart.items || []) if (productIds.has(item.productId)) await connection.execute('INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)', [cart.userId, item.productId, item.quantity])
    }
    for (const order of validData.orders) {
      await connection.execute('INSERT INTO orders (id, user_id, fullname, phone, address, payment_method, payment_json, total, status, cancel_requested, cancel_requested_at, cancel_request_rejected_at, cancelled_at, cancelled_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [order.id, userIds.has(order.userId) ? order.userId : null, order.fullname, order.phone || '', order.address || '', order.paymentMethod || 'cod', order.payment ? JSON.stringify(order.payment) : null, order.total, order.status || 'pending', order.cancelRequested ? 1 : 0, order.cancelRequestedAt || null, order.cancelRequestRejectedAt || null, order.cancelledAt || null, order.cancelledBy || null, order.createdAt])
      for (const item of order.items || []) await connection.execute('INSERT INTO order_items (order_id, product_id, name, price, old_price, sale, image, quantity, subtotal) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', [order.id, productIds.has(item.productId) ? item.productId : null, item.name, item.price, item.oldPrice || null, item.sale || null, item.image || null, item.quantity, Number.isSafeInteger(item.subtotal) ? item.subtotal : 0])
    }
    for (const voucher of validData.vouchers) await connection.execute('INSERT INTO vouchers (id, code, type, value, min_order, max_discount, usage_limit, used, start_at, end_at, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [voucher.id, voucher.code, voucher.type, voucher.value, voucher.minOrder || 0, voucher.maxDiscount || 0, voucher.usageLimit || 1, voucher.used || 0, voucher.startAt || null, voucher.endAt || null, voucher.active ? 1 : 0, voucher.createdAt])
    for (const ticket of validData.tickets) {
      await connection.execute('INSERT INTO tickets (id, code, user_id, customer, email, phone, subject, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [ticket.id, ticket.code, userIds.has(ticket.userId) ? ticket.userId : null, ticket.customer, ticket.email || null, ticket.phone || null, ticket.subject, ticket.status || 'open', ticket.createdAt, ticket.updatedAt])
      for (const message of ticket.messages || []) await connection.execute('INSERT INTO ticket_messages (ticket_id, sender_id, sender_role, sender_name, content, created_at) VALUES (?, ?, ?, ?, ?, ?)', [ticket.id, message.senderId, message.senderRole, message.senderName, message.content, message.createdAt])
    }
    await connection.commit()
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export async function loadDb() {
  if (isMysqlConfigured()) return loadMysqlDb()
  dbCache = await ensureJsonDb()
  return validateDatabase(dbCache)
}

export async function saveDb(data) {
  const validData = validateDatabase(data)
  if (isMysqlConfigured()) {
    await saveMysqlDb(validData)
    return
  }
  await writeFile(dbPath, JSON.stringify(validData, null, 2))
  dbCache = validData
}

export function getDatabaseMode() {
  return isMysqlConfigured() ? 'mysql' : 'json'
}
