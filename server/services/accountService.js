import { randomUUID } from 'node:crypto'
import { loadDb, saveDb } from '../database.js'
import { hashPassword } from './authService.js'
import { getTrimmedString, validateAccountValues } from '../utils/validators.js'

function getMembership(totalSpent) {
  if (totalSpent >= 100000000) return { key: 'diamond', label: 'Kim Cương', nextThreshold: null }
  if (totalSpent >= 10000000) return { key: 'gold', label: 'Vàng', nextThreshold: 100000000 }
  return { key: 'silver', label: 'Bạc', nextThreshold: 10000000 }
}

const toSafeAccount = (user, totalSpent = 0) => ({ id: user.id, fullname: user.fullname, phone: user.phone, email: user.email, role: user.role, status: user.status || 'active', totalSpent, membership: getMembership(totalSpent) })

function getCompletedSpendingByUser(orders) {
  const spending = new Map()
  for (const order of orders) {
    if (order.status !== 'completed' || typeof order.userId !== 'string') continue
    const total = Number(order.total)
    if (!Number.isSafeInteger(total) || total < 0) continue
    spending.set(order.userId, (spending.get(order.userId) || 0) + total)
  }
  return spending
}

function getAccountUpdate(user, body) {
  const account = { email: user.email, fullname: body.fullname === undefined ? user.fullname : getTrimmedString(body.fullname).replace(/\s+/g, ' '), phone: body.phone === undefined ? user.phone : getTrimmedString(body.phone), role: body.role === undefined ? user.role : getTrimmedString(body.role), status: body.status === undefined ? user.status || 'active' : getTrimmedString(body.status), password: user.password }
  return validateAccountValues(account)
}

export async function getAccounts() {
  const data = await loadDb()
  const spending = getCompletedSpendingByUser(data.orders)
  return data.users.map((user) => toSafeAccount(user, spending.get(user.id) || 0))
}

export async function getAccount(id) {
  const data = await loadDb()
  const user = data.users.find((entry) => entry.id === id)
  const spending = getCompletedSpendingByUser(data.orders)
  return user ? { status: 200, payload: { account: toSafeAccount(user, spending.get(user.id) || 0) } } : { status: 404, payload: { message: 'Không tìm thấy tài khoản.' } }
}

export async function createAccount(body) {
  const accountInput = { email: getTrimmedString(body.email).toLowerCase(), fullname: getTrimmedString(body.fullname).replace(/\s+/g, ' '), phone: getTrimmedString(body.phone), role: getTrimmedString(body.role) || 'staff', status: 'active', password: getTrimmedString(body.password) }
  const validation = validateAccountValues(accountInput, { requirePassword: true })
  if (validation.message) return { status: 400, payload: { message: validation.message } }
  const data = await loadDb()
  if (data.users.some((user) => user.email.toLowerCase() === accountInput.email)) return { status: 409, payload: { message: 'Email này đã được đăng ký.' } }
  const user = { id: randomUUID(), ...accountInput, password: await hashPassword(accountInput.password) }
  data.users.push(user)
  await saveDb(data)
  return { status: 201, payload: { account: toSafeAccount(user) } }
}

export async function updateAccount(id, body) {
  const data = await loadDb()
  const user = data.users.find((entry) => entry.id === id)
  if (!user) return { status: 404, payload: { message: 'Không tìm thấy tài khoản.' } }
  const validation = getAccountUpdate(user, body)
  if (validation.message) return { status: 400, payload: { message: validation.message } }
  if (user.role === 'admin' && validation.account.role !== 'admin' && data.users.filter((entry) => entry.role === 'admin').length === 1) return { status: 409, payload: { message: 'Không thể thay đổi vai trò của Admin cuối cùng.' } }
  Object.assign(user, validation.account)
  await saveDb(data)
  return { status: 200, payload: { account: toSafeAccount(user) } }
}

export async function deleteAccount(id, currentUserId) {
  const data = await loadDb()
  const userIndex = data.users.findIndex((entry) => entry.id === id)
  if (userIndex === -1) return { status: 404, payload: { message: 'Không tìm thấy tài khoản.' } }
  const user = data.users[userIndex]
  if (user.id === currentUserId) return { status: 409, payload: { message: 'Không thể xoá tài khoản đang đăng nhập.' } }
  if (user.role === 'admin' && data.users.filter((entry) => entry.role === 'admin').length === 1) return { status: 409, payload: { message: 'Không thể xoá tài khoản Admin cuối cùng.' } }
  data.users.splice(userIndex, 1)
  data.carts = data.carts.filter((cart) => cart.userId !== user.id)
  await saveDb(data)
  return { status: 200, payload: { ok: true } }
}
