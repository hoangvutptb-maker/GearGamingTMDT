import { loadDb } from '../database.js'
import { unauthorized, forbidden, serverError } from '../utils/response.js'
import { verifyAccessToken } from '../services/tokenService.js'

function getBearerToken(req) {
  const authorization = req.headers.authorization
  if (typeof authorization !== 'string') return ''
  const [scheme, token] = authorization.trim().split(/\s+/)
  return scheme?.toLowerCase() === 'bearer' && token ? token : ''
}

export async function authenticate(req, res) {
  const token = getBearerToken(req)
  if (!token) {
    unauthorized(res, { message: 'Token không hợp lệ.' })
    return false
  }

  try {
    const payload = verifyAccessToken(token)
    if (!payload || typeof payload.id !== 'string' || typeof payload.role !== 'string') {
      unauthorized(res, { message: 'Token không hợp lệ.' })
      return false
    }

    const data = await loadDb()
    const user = data.users.find((entry) => entry?.id === payload.id)
    if (!user || user.status === 'locked') {
      unauthorized(res, { message: 'Token không hợp lệ.' })
      return false
    }

    req.user = {
      id: user.id,
      fullname: user.fullname,
      phone: user.phone,
      email: user.email,
      role: user.role,
    }
    return true
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      unauthorized(res, { message: 'Token không hợp lệ.' })
      return false
    }

    console.error('Authentication failed:', error)
    serverError(res, { message: 'Không thể xác thực lúc này. Vui lòng thử lại.' })
    return false
  }
}

function requireRole(req, res, roles) {
  if (!req.user) {
    unauthorized(res, { message: 'Bạn cần đăng nhập để thực hiện thao tác này.' })
    return false
  }
  if (!roles.includes(req.user.role)) {
    forbidden(res, { message: 'Bạn không có quyền thực hiện thao tác này.' })
    return false
  }
  return true
}

export const requireAdmin = (req, res) => requireRole(req, res, ['admin'])
export const requireStaff = (req, res) => requireRole(req, res, ['staff'])
export const requireAdminOrStaff = (req, res) => requireRole(req, res, ['admin', 'staff'])
