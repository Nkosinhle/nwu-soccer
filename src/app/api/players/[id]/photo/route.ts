import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { Player } from '@/lib/models'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const { error } = await requireAuth(req, ['admin', 'coach'])
  if (error) return error

  try {
    const formData = await req.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    const validTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        {
          error: 'Invalid file type. Use JPG, PNG or WebP',
        },
        { status: 400 }
      )
    }

    // Reduced from 5 MB to 1 MB.
    // Player photos are displayed as small avatars,
    // so very large originals are unnecessary.
    const MAX_SIZE = 1 * 1024 * 1024

    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        {
          error: 'Image too large. Please use an image smaller than 1 MB.',
        },
        { status: 400 }
      )
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const ext =
      file.type === 'image/png'
        ? 'png'
        : file.type === 'image/webp'
        ? 'webp'
        : 'jpg'

    const filename = `${id}.${ext}`

    const dir = path.join(
      process.cwd(),
      'public',
      'images',
      'players'
    )

    const filepath = path.join(dir, filename)

    await mkdir(dir, { recursive: true })
    await writeFile(filepath, buffer)

    const url = `/images/players/${filename}`

    await connectDB()

    const player = await Player.findByIdAndUpdate(
      id,
      { profileImage: url },
      { new: true }
    )

    if (!player) {
      return NextResponse.json(
        { error: 'Player not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ url })
  } catch (err) {
    console.error('[Photo Upload Error]', err)

    return NextResponse.json(
      { error: 'Photo upload failed' },
      { status: 500 }
    )
  }
}