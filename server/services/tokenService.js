import jwt from 'jsonwebtoken'
import 'dotenv/config'

function getJwtConfig() {
  const secret = process.env.JWT_SECRET
  const expiresIn = process.env.JWT_EXPIRES_IN || '1h'

  if (!secret) {
    throw new Error('JWT_SECRET is not configured')
  }

  return { secret, expiresIn }
}

export function signAccessToken(user) {
  const { secret, expiresIn } = getJwtConfig()
  return jwt.sign({ id: user.id, role: user.role }, secret, { expiresIn })
}

export function verifyAccessToken(token) {
  const { secret } = getJwtConfig()
  return jwt.verify(token, secret)
}
