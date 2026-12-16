
import { Router } from 'express'
import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
} from '@aws-sdk/client-s3'

import { requireAdmin } from '../middleware/auth.js'

const router = Router()

// Check that all required Cloudflare R2 environment variables exist.
const requiredR2Env = [
  'R2_ENDPOINT',
  'R2_ACCESS_KEY_ID',
  'R2_SECRET_ACCESS_KEY',
  'R2_BUCKET_NAME',
]

const missingR2Env = requiredR2Env.filter(
  (key) => !process.env[key],
)

if (missingR2Env.length > 0) {
  throw new Error(
    `Missing R2 environment variables: ${missingR2Env.join(', ')}`,
  )
}

// Connect to Cloudflare R2.
const s3 = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
})

const bucket = process.env.R2_BUCKET_NAME
const objectKey = 'registrations.json'

// Retrieve registrations from Cloudflare R2.
async function readRegistrations() {
  try {
    const result = await s3.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: objectKey,
      }),
    )

    const contents = await result.Body.transformToString()
    const registrations = JSON.parse(contents)

    if (!Array.isArray(registrations)) {
      throw new Error('Stored registrations data is invalid.')
    }

    return registrations
  } catch (error) {
    // An empty bucket means there are no registrations yet.
    if (
      error.name === 'NoSuchKey' ||
      error.$metadata?.httpStatusCode === 404
    ) {
      return []
    }

    throw error
  }
}

// Save registrations to Cloudflare R2.
async function saveRegistrations(registrations) {
  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      Body: JSON.stringify(registrations, null, 2),
      ContentType: 'application/json',
    }),
  )
}

const requiredFields = [
  'fullName',
  'gender',
  'whatsapp',
  'occupation',
  'languages',
  'church',
  'churchRole',
  'previousOutreach',
  'expectations',
  'holySpirit',
  'medicalCondition',
  'foodAllergy',
  'emergencyName',
  'emergencyContact',
  'departureLocation',
]

// Submit a new registration.
router.post('/', async (req, res) => {
  try {
    const submission = req.body

    if (
      !submission ||
      typeof submission !== 'object' ||
      Array.isArray(submission)
    ) {
      return res.status(400).json({
        message: 'Invalid registration data.',
      })
    }

    const missingFields = requiredFields.filter(
      (field) =>
        typeof submission[field] !== 'string' ||
        !submission[field].trim(),
    )

    if (missingFields.length > 0) {
      return res.status(400).json({
        message: 'Please complete all required fields.',
        missingFields,
      })
    }

    if (
      submission.previousOutreach === 'Yes' &&
      !submission.lastParticipation
    ) {
      return res.status(400).json({
        message: 'Please provide your last participation year.',
      })
    }

    if (
      submission.medicalCondition === 'Yes' &&
      !submission.medicalDetails?.trim()
    ) {
      return res.status(400).json({
        message: 'Please provide your medical condition details.',
      })
    }

    if (
      submission.foodAllergy === 'Yes' &&
      !submission.allergyDetails?.trim()
    ) {
      return res.status(400).json({
        message: 'Please provide your food allergy details.',
      })
    }

    const registrations = await readRegistrations()

    const allowedOptionalFields = [
      'otherContact',
      'programme',
      'lastParticipation',
      'medicalDetails',
      'allergyDetails',
    ]

    const registration = {
      id: crypto.randomUUID(),

      ...Object.fromEntries(
        Object.entries(submission).filter(
          ([key, value]) =>
            (requiredFields.includes(key) ||
              allowedOptionalFields.includes(key)) &&
            typeof value === 'string',
        ),
      ),

      registrationStatus: 'pending',
      submittedAt: new Date().toISOString(),
    }

    registrations.push(registration)

    await saveRegistrations(registrations)

    return res.status(201).json({
      message: 'Registration submitted successfully.',
      registrationId: registration.id,
    })
  } catch (error) {
    console.error('Registration error:', error)

    return res.status(500).json({
      message: 'Unable to save your registration. Please try again.',
    })
  }
})

// Update a registration's status.
router.patch('/:id/status', requireAdmin, async (req, res) => {
  try {
    const { status } = req.body

    const allowedStatuses = [
      'pending',
      'confirmed',
      'cancelled',
    ]

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: 'Invalid registration status.',
      })
    }

    const registrations = await readRegistrations()

    const index = registrations.findIndex(
      (registration) => registration.id === req.params.id,
    )

    if (index === -1) {
      return res.status(404).json({
        message: 'Registration not found.',
      })
    }

    registrations[index].registrationStatus = status

    await saveRegistrations(registrations)

    return res.json({
      message: 'Registration status updated.',
      registration: registrations[index],
    })
  } catch (error) {
    console.error('Status update error:', error)

    return res.status(500).json({
      message: 'Unable to update registration status.',
    })
  }
})

// Retrieve all registrations (admin only).
router.get('/', requireAdmin, async (req, res) => {
  try {
    const registrations = await readRegistrations()

    return res.json({
      total: registrations.length,
      registrations: registrations.sort(
        (a, b) =>
          new Date(b.submittedAt) - new Date(a.submittedAt),
      ),
    })
  } catch (error) {
    console.error('Unable to retrieve registrations:', error)

    return res.status(500).json({
      message: 'Unable to retrieve registrations.',
    })
  }
})

export default router
