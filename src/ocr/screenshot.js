const maxFileSize = 15 * 1024 * 1024
const maxImageEdge = 2300
const maxImagePixels = 4_000_000

export async function checkScreenshot(file) {
  if (file.size > maxFileSize) throw new Error('Choose an image no larger than 15 MB.')

  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const ascii = String.fromCharCode(...header)
  const png = [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => header[index] === byte)
  const jpeg = header[0] === 255 && header[1] === 216 && header[2] === 255
  const webp = ascii.startsWith('RIFF') && ascii.slice(8) === 'WEBP'

  if (!png && !jpeg && !webp) throw new Error('Choose a valid PNG, JPEG, or WebP image.')
}

export async function prepareScreenshot(file) {
  let image
  try {
    image = await createImageBitmap(file)
  } catch {
    throw new Error('This image could not be opened. Try another PNG, JPEG, or WebP.')
  }

  try {
    const { width, height } = image
    const scale = Math.min(1, maxImageEdge / Math.max(width, height), Math.sqrt(maxImagePixels / (width * height)))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(width * scale))
    canvas.height = Math.max(1, Math.round(height * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('The browser could not prepare this image.')

    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('The browser could not prepare this image.')))
    })
  } finally {
    image.close()
  }
}
