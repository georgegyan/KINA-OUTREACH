
import { Router } from 'express'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

const currentDirectory = path.dirname(fileURLToPath(import.meta.url))

// Render's persistent disk will use /var/data.
// Locally, registrations remain in the backend's data folder.
const dataDirectory =
  process.env.DATA_DIR || path.resolve(currentDirectory, '../../data')

const storagePath = path.join(dataDirectory, 'registrations.json')

async function ensureStorage() {
  await mkdir(dataDirectory, { recursive: true })

  try {
    await readFile(storagePath, 'utf8')
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    await writeFile(storagePath, '[]', 'utf8')
  }
}

async function readRegistrations() {
  await ensureStorage()
  const contents = await readFile(storagePath, 'utf8')
  return JSON.parse(contents)
}

async function saveRegistrations(registrations) {
  await ensureStorage()

  await writeFile(
    storagePath,
    JSON.stringify(registrations, null, 2),
    'utf8',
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

router.post('/', async (req, res) => {
  try {
    const submission = req.body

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

    const registration = {
      id: crypto.randomUUID(),
      ...Object.fromEntries(
        Object.entries(submission).filter(
          ([key, value]) =>
            requiredFields.includes(key) ||
            [
              'otherContact',
              'programme',
              'lastParticipation',
              'medicalDetails',
              'allergyDetails',
            ].includes(key),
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

router.patch('/:id/status', requireAdmin, async (req, res) => {
  try {
    const { status } = req.body

    const allowedStatuses = ['pending', 'confirmed', 'cancelled']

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
