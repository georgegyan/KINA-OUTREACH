
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'

import authRoutes from './routes/auth.js'
import registrationRoutes from './routes/registrations.js'

const app = express()
const PORT = process.env.PORT || 5000

if (
  !process.env.JWT_SECRET ||
  !process.env.ADMIN_USERNAME ||
  !process.env.ADMIN_PASSWORD
) {
  throw new Error('Missing required environment variables.')
}

app.use(helmet())

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
  }),
)

app.use(express.json({ limit: '20kb' }))

app.use(
  '/api/registrations',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
  }),
)

app.get('/api/health', (req, res) => {
  res.json({
    message: 'KINA Outreach API is running.',
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/registrations', registrationRoutes)

app.use((req, res) => {
  res.status(404).json({
    message: 'API endpoint not found.',
  })
})

app.listen(PORT, () => {
  console.log(`KINA Outreach API running on port ${PORT}`)
})
