import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseProductPrice } from '../server/utils/validators.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const data = JSON.parse((await readFile(path.join(root, 'server', 'data.json'), 'utf8')).replace(/^\uFEFF/, ''))
const schema = await readFile(path.join(root, 'database', 'schema.sql'), 'utf8')
const outputPath = path.join(root, 'database', 'gearmax.sql')

function value(input) {
  if (input === null || input === undefined || input === '') return 'NULL'
  if (typeof input === 'number') return Number.isFinite(input) ? String(input) : 'NULL'
  if (typeof input === 'boolean') return input ? '1' : '0'
  const escaped = String(input)
    .replace(/\\/g, '\\\\')
    .replace(/\u0000/g, '\\0')
    .replace(/'/g, "''")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
  return `'${escaped}'`
}

function insert(table, columns, rows) {
  if (!rows.length) return ''
  const names = columns.map((column) => `\`${column}\``).join(', ')
  return `INSERT INTO \`${table}\` (${names}) VALUES\n${rows.map((row) => `(${row.map(value).join(', ')})`).join(',\n')};\n`
}

const userIds = new Set(data.users.map((user) => user.id))
const productIds = new Set(data.products.map((product) => product.id))
const statements = [
  schema,
  '\nSET FOREIGN_KEY_CHECKS = 0;\n',
  ...['ticket_messages', 'tickets', 'order_items', 'orders', 'cart_items', 'carts', 'vouchers', 'products', 'users'].map((table) => `DELETE FROM \`${table}\`;\n`),
  insert('users', ['id', 'fullname', 'phone', 'email', 'password', 'role', 'status'], data.users.map((user) => [user.id, user.fullname, user.phone || '', user.email, user.password, user.role, user.status || 'active'])),
  insert('products', ['id', 'name', 'category', 'price', 'old_price', 'sale', 'image', 'stock', 'status', 'featured', 'is_new', 'flash_sale', 'specs_json'], data.products.map((product) => [product.id, product.name, product.category || '', product.price, product.oldPrice, product.sale, product.image, product.stock, product.status === 'hidden' ? 'hidden' : 'active', product.featured ? 1 : 0, product.isNew ? 1 : 0, product.flashSale ? 1 : 0, JSON.stringify(product.specs || {})])),
  insert('carts', ['user_id'], data.carts.filter((cart) => userIds.has(cart.userId)).map((cart) => [cart.userId])),
  insert('cart_items', ['user_id', 'product_id', 'quantity'], data.carts.flatMap((cart) => (cart.items || []).filter((item) => userIds.has(cart.userId) && productIds.has(item.productId)).map((item) => [cart.userId, item.productId, item.quantity]))),
  insert('orders', ['id', 'user_id', 'fullname', 'phone', 'address', 'payment_method', 'payment_json', 'total', 'status', 'cancel_requested', 'cancel_requested_at', 'cancel_request_rejected_at', 'cancelled_at', 'cancelled_by', 'created_at'], data.orders.map((order) => [order.id, userIds.has(order.userId) ? order.userId : null, order.fullname, order.phone || '', order.address || '', order.paymentMethod || 'cod', order.payment ? JSON.stringify(order.payment) : null, order.total, order.status || 'pending', order.cancelRequested ? 1 : 0, order.cancelRequestedAt, order.cancelRequestRejectedAt, order.cancelledAt, order.cancelledBy, order.createdAt])),
  insert('order_items', ['order_id', 'product_id', 'name', 'price', 'old_price', 'sale', 'image', 'quantity', 'subtotal'], data.orders.flatMap((order) => (order.items || []).map((item) => { const productId = item.productId ?? item.id; const price = parseProductPrice(item.price) || 0; return [order.id, productIds.has(productId) ? productId : null, item.name, item.price, item.oldPrice, item.sale, item.image, item.quantity, Number.isSafeInteger(item.subtotal) ? item.subtotal : price * item.quantity] }))),
  insert('vouchers', ['id', 'code', 'type', 'value', 'min_order', 'max_discount', 'usage_limit', 'used', 'start_at', 'end_at', 'active', 'created_at'], (data.vouchers || []).map((voucher) => [voucher.id, voucher.code, voucher.type, voucher.value, voucher.minOrder || 0, voucher.maxDiscount || 0, voucher.usageLimit || 1, voucher.used || 0, voucher.startAt, voucher.endAt, voucher.active ? 1 : 0, voucher.createdAt])),
  insert('tickets', ['id', 'code', 'user_id', 'customer', 'email', 'phone', 'subject', 'status', 'created_at', 'updated_at'], (data.tickets || []).map((ticket) => [ticket.id, ticket.code, userIds.has(ticket.userId) ? ticket.userId : null, ticket.customer, ticket.email, ticket.phone, ticket.subject, ticket.status || 'open', ticket.createdAt, ticket.updatedAt])),
  insert('ticket_messages', ['ticket_id', 'sender_id', 'sender_role', 'sender_name', 'content', 'created_at'], (data.tickets || []).flatMap((ticket) => (ticket.messages || []).map((message) => [ticket.id, message.senderId, message.senderRole, message.senderName, message.content, message.createdAt]))),
  'SET FOREIGN_KEY_CHECKS = 1;\n',
]

await mkdir(path.dirname(outputPath), { recursive: true })
await writeFile(outputPath, statements.join(''), 'utf8')
console.log(`Đã tạo ${outputPath}`)
console.log(`Dữ liệu: ${data.users.length} tài khoản, ${data.products.length} sản phẩm, ${data.orders.length} đơn hàng.`)
