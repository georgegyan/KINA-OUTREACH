
import jwt from 'jsonwebtoken'

export function requireAdmin(req, res, next) {
  const authorization = req.headers.authorization

  if (!authorization?.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Authentication required.',
    })
  }

  const token = authorization.split(' ')[1]

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    if (decoded.role !== 'admin') {
      return res.status(403).json({
        message: 'Administrator access required.',
      })
    }

    req.admin = decoded
    next()
  } catch {
    return res.status(401).json({
      message: 'Your session has expired. Please log in again.',
    })
  }
}
