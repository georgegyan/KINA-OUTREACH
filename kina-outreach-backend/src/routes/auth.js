
import { Router } from 'express'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { rateLimit } from 'express-rate-limit'

const router = Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: {
    message: 'Too many login attempts. Try again later.',
  },
})

router.post('/login', loginLimiter, async (req, res) => {
  const { username, password } = req.body

  if (
    username !== process.env.ADMIN_USERNAME ||
    typeof password !== 'string'
  ) {
    return res.status(401).json({
      message: 'Invalid username or password.',
    })
  }

  const passwordHash = await bcrypt.hash(
    process.env.ADMIN_PASSWORD,
    12,
  )

  const validPassword = await bcrypt.compare(
    password,
    passwordHash,
  )

  if (!validPassword) {
    return res.status(401).json({
      message: 'Invalid username or password.',
    })
  }

  const token = jwt.sign(
    {
      role: 'admin',
      username,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '8h',
    },
  )

  res.json({
    message: 'Login successful.',
    token,
    admin: {
      username,
    },
  })
})

export default router
