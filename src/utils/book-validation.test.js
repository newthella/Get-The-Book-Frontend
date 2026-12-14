import { describe, expect, it } from 'vitest'
import fixtureCases from './book-validation-cases.json'
import { toBookInput, validateBook, validateField } from './book-validation.js'

const TEST_OPTIONS = {
  genres: ['Komedi', 'Petualangan', 'Romantis', 'Pengembangan Diri'],
  languages: ['Indonesia', 'Inggris'],
  statuses: [
    { value: 'AVAILABLE', label: 'Tersedia' },
    { value: 'UNAVAILABLE', label: 'Tidak Tersedia' },
  ],
}

describe('book-validation', () => {
  it.each(fixtureCases)('matches backend fixture: $name', ({ input, expectedErrors }) => {
    const errors = validateBook(input, TEST_OPTIONS)
    expect(Object.keys(errors).sort()).toEqual([...expectedErrors].sort())
  })

  it('validates ISBN-10 (with X) and ISSN (8 digits)', () => {
    const base = {
      id: 'B010',
      title: 'Test',
      genre: 'Komedi',
      author: 'Penulis',
      publisher: 'Penerbit',
      language: 'Indonesia',
      publicationYear: '2020',
      stock: '1',
    }

    expect(validateBook({ ...base, isbnIssn: '0-306-40615-2' }, TEST_OPTIONS)).toEqual({})
    expect(validateBook({ ...base, isbnIssn: '0-8044-2957-X' }, TEST_OPTIONS)).toEqual({})
    expect(validateBook({ ...base, isbnIssn: '0317-8471' }, TEST_OPTIONS)).toEqual({})
    expect(validateBook({ ...base, isbnIssn: '0317-8472' }, TEST_OPTIONS)).toHaveProperty('isbnIssn')
  })

  it('accepts free-text language up to 50 chars and rejects > 50 chars', () => {
    expect(validateField('language', { language: 'Bahasa Jawa' }, TEST_OPTIONS)).toBeUndefined()
    expect(validateField('language', { language: 'L'.repeat(51) }, TEST_OPTIONS)).toBe(
      'Bahasa wajib diisi (maks. 50 karakter).',
    )
  })

  it('normalizes form values in toBookInput and omits id in edit mode', () => {
    const values = {
      id: ' b003 ',
      title: '  Manusia Setengah Salmon  ',
      genre: 'Komedi',
      author: ' Raditya Dika ',
      publisher: ' Gagas Media ',
      language: 'Indonesia',
      physicalDescription: '   ',
      publicationYear: '2011',
      isbnIssn: ' 978-979-780-530-2 ',
      stock: '4',
      synopsis: '',
    }

    expect(toBookInput(values, 'create')).toEqual({
      id: 'B003',
      title: 'Manusia Setengah Salmon',
      genre: 'Komedi',
      author: 'Raditya Dika',
      publisher: 'Gagas Media',
      language: 'Indonesia',
      physicalDescription: null,
      publicationYear: 2011,
      isbnIssn: '978-979-780-530-2',
      stock: 4,
      synopsis: null,
    })

    const editInput = toBookInput(values, 'edit')
    expect(editInput).not.toHaveProperty('id')
  })
})
