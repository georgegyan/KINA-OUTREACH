
import 'dotenv/config'

import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  S3Client,
  HeadObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
} from '@aws-sdk/client-s3'

const currentDirectory = path.dirname(fileURLToPath(import.meta.url))

const localFile = path.resolve(
  currentDirectory,
  '../data/registrations.json',
)

const bucket = process.env.R2_BUCKET_NAME
const objectKey = 'registrations.json'

const requiredEnv = [
  'R2_ENDPOINT',
  'R2_ACCESS_KEY_ID',
  'R2_SECRET_ACCESS_KEY',
  'R2_BUCKET_NAME',
]

const missingEnv = requiredEnv.filter(
  (key) => !process.env[key],
)

if (missingEnv.length > 0) {
  console.error(
    `Missing environment variables: ${missingEnv.join(', ')}`,
  )
  process.exit(1)
}

const s3 = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
})

async function main() {
  console.log('Starting KINA Outreach data migration...')

  // Read the existing local registrations.
  const localContents = await readFile(localFile, 'utf8')
  const registrations = JSON.parse(localContents)

  if (!Array.isArray(registrations)) {
    throw new Error('Local registrations file must contain a JSON array.')
  }

  console.log(`Local registrations found: ${registrations.length}`)

  // Check whether the destination object already exists.
  try {
    await s3.send(
      new HeadObjectCommand({
        Bucket: bucket,
        Key: objectKey,
      }),
    )

    throw new Error(
      'A registrations.json object already exists in R2. Migration stopped to prevent overwriting it.',
    )
  } catch (error) {
    if (
      error.message.includes('already exists')
    ) {
      throw error
    }

    const statusCode = error.$metadata?.httpStatusCode

    if (
      error.name !== 'NotFound' &&
      error.name !== 'NoSuchKey' &&
      statusCode !== 404
    ) {
      throw error
    }
  }

  console.log('R2 destination is available.')

  // Upload the existing registrations.
  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      Body: JSON.stringify(registrations, null, 2),
      ContentType: 'application/json',
    }),
  )

  console.log('Registration data uploaded. Verifying...')

  // Read the uploaded object back.
  const result = await s3.send(
    new GetObjectCommand({
      Bucket: bucket,
      Key: objectKey,
    }),
  )

  const uploadedContents = await result.Body.transformToString()
  const uploadedRegistrations = JSON.parse(uploadedContents)

  if (!Array.isArray(uploadedRegistrations)) {
    throw new Error('R2 verification failed: invalid data format.')
  }

  if (uploadedRegistrations.length !== registrations.length) {
    throw new Error(
      `R2 verification failed. Local: ${registrations.length}, R2: ${uploadedRegistrations.length}`,
    )
  }

  const localIds = registrations.map((item) => item.id).sort()
  const uploadedIds = uploadedRegistrations.map((item) => item.id).sort()

  if (JSON.stringify(localIds) !== JSON.stringify(uploadedIds)) {
    throw new Error('R2 verification failed: registration IDs do not match.')
  }

  console.log('-----------------------------------')
  console.log('MIGRATION COMPLETED SUCCESSFULLY')
  console.log(`Local registrations: ${registrations.length}`)
  console.log(`R2 registrations: ${uploadedRegistrations.length}`)
  console.log('Registration IDs verified.')
  console.log('-----------------------------------')
}

main().catch((error) => {
  console.error('Migration failed:', error.message)
  process.exitCode = 1
})
