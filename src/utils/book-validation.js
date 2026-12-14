const ID_PATTERN = /^[A-Z0-9-]{1,20}$/
const MAX_TITLE_LENGTH = 255
const MAX_PERSON_LENGTH = 255
const MAX_LANGUAGE_LENGTH = 50
const MAX_PHYSICAL_DESC_LENGTH = 500
const MAX_SYNOPSIS_LENGTH = 2000
const MIN_YEAR = 1000
const MIN_STOCK = 0
const MAX_STOCK = 9999

const ALLOWED_KEYS = new Set([
  'id',
  'title',
  'genre',
  'author',
  'publisher',
  'language',
  'physicalDescription',
  'publicationYear',
  'isbnIssn',
  'stock',
  'synopsis',
])

function isValidIsbn10OrIssn(digits, length) {
  let sum = 0
  for (let i = 0; i < length; i += 1) {
    const ch = digits[i]
    const val = ch === 'X' && i === length - 1 ? 10 : Number(ch)
    if (Number.isNaN(val)) return false
    sum += val * (length - i)
  }
  return sum % 11 === 0
}

function isValidIsbn13(digits) {
  let sum = 0
  for (let i = 0; i < 13; i += 1) {
    const val = Number(digits[i])
    if (Number.isNaN(val)) return false
    sum += val * (i % 2 === 0 ? 1 : 3)
  }
  return sum % 10 === 0
}

export function isValidIsbnIssn(raw) {
  if (typeof raw !== 'string') return false
  const cleaned = raw.replace(/\s+/g, '')
  if (!/^[0-9-]+X?$/i.test(cleaned)) return false
  const digits = cleaned.replace(/-/g, '').toUpperCase()
  if (digits.length === 8) return isValidIsbn10OrIssn(digits, 8)
  if (digits.length === 10) return isValidIsbn10OrIssn(digits, 10)
  if (digits.length === 13) return isValidIsbn13(digits)
  return false
}

function parseInteger(value) {
  if (typeof value === 'number') {
    return Number.isInteger(value) ? value : null
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!/^-?\d+$/.test(trimmed)) return null
    return Number(trimmed)
  }
  return null
}

function trimString(value) {
  return typeof value === 'string' ? value.trim() : ''
}

export function validateField(name, values, options = {}) {
  const genres = options.genres || []
  const currentYear = new Date().getFullYear()

  switch (name) {
    case 'id': {
      const id = trimString(values.id).toUpperCase()
      if (!id || !ID_PATTERN.test(id)) {
        return 'ID buku hanya boleh huruf, angka, dan tanda hubung (maks. 20).'
      }
      return undefined
    }
    case 'title': {
      const title = trimString(values.title)
      if (!title || title.length > MAX_TITLE_LENGTH) {
        return 'Judul buku wajib diisi (maks. 255 karakter).'
      }
      return undefined
    }
    case 'genre': {
      if (!values.genre || (genres.length > 0 && !genres.includes(values.genre))) {
        return 'Pilih genre dari daftar.'
      }
      return undefined
    }
    case 'author': {
      const author = trimString(values.author)
      if (!author || author.length > MAX_PERSON_LENGTH) {
        return 'Nama penulis wajib diisi (maks. 255 karakter).'
      }
      return undefined
    }
    case 'publisher': {
      const publisher = trimString(values.publisher)
      if (!publisher || publisher.length > MAX_PERSON_LENGTH) {
        return 'Nama penerbit wajib diisi (maks. 255 karakter).'
      }
      return undefined
    }
    case 'language': {
      const language = trimString(values.language)
      if (!language || language.length > MAX_LANGUAGE_LENGTH) {
        return 'Bahasa wajib diisi (maks. 50 karakter).'
      }
      return undefined
    }
    case 'physicalDescription': {
      const desc = trimString(values.physicalDescription)
      if (desc.length > MAX_PHYSICAL_DESC_LENGTH) {
        return 'Deskripsi fisik maksimal 500 karakter.'
      }
      return undefined
    }
    case 'publicationYear': {
      const year = parseInteger(values.publicationYear)
      if (year === null || year < MIN_YEAR || year > currentYear) {
        return `Tahun terbit harus antara ${MIN_YEAR} dan ${currentYear}.`
      }
      return undefined
    }
    case 'isbnIssn': {
      if (!isValidIsbnIssn(trimString(values.isbnIssn))) {
        return 'ISBN/ISSN tidak valid. Periksa kembali digit terakhir.'
      }
      return undefined
    }
    case 'stock': {
      const stock = parseInteger(values.stock)
      if (stock === null || stock < MIN_STOCK || stock > MAX_STOCK) {
        return 'Stok harus bilangan bulat 0–9999.'
      }
      return undefined
    }
    case 'synopsis': {
      const synopsis = trimString(values.synopsis)
      if (synopsis.length > MAX_SYNOPSIS_LENGTH) {
        return 'Sinopsis maksimal 2000 karakter.'
      }
      return undefined
    }
    default:
      return undefined
  }
}

export function validateBook(values, options = {}, { mode = 'create' } = {}) {
  const errors = {}

  for (const key of Object.keys(values)) {
    if (!ALLOWED_KEYS.has(key)) {
      errors[key] = 'Field tidak dikenal.'
    }
  }

  const fields = [
    ...(mode === 'create' ? ['id'] : []),
    'title',
    'genre',
    'author',
    'publisher',
    'language',
    'physicalDescription',
    'publicationYear',
    'isbnIssn',
    'stock',
    'synopsis',
  ]

  for (const field of fields) {
    const err = validateField(field, values, options)
    if (err) {
      errors[field] = err
    }
  }

  return errors
}

export function toBookInput(values, mode = 'create') {
  const physicalDescription = trimString(values.physicalDescription)
  const synopsis = trimString(values.synopsis)

  const payload = {
    title: trimString(values.title),
    genre: values.genre,
    author: trimString(values.author),
    publisher: trimString(values.publisher),
    language: trimString(values.language),
    physicalDescription: physicalDescription || null,
    publicationYear: parseInteger(values.publicationYear),
    isbnIssn: trimString(values.isbnIssn).replace(/\s+/g, '').toUpperCase(),
    stock: parseInteger(values.stock),
    synopsis: synopsis || null,
  }

  if (mode === 'create') {
    payload.id = trimString(values.id).toUpperCase()
  }

  return payload
}
