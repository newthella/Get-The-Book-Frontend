import { useCallback, useEffect, useRef, useState } from 'react'
import { getBookOptions, listBooks } from '../api/books-api.js'

const SEARCH_DEBOUNCE_MS = 300
const EMPTY_OPTIONS = { genres: [], languages: [], statuses: [] }

export function useBooks({ limit = 10 } = {}) {
  const [query, setQuery] = useState({ searchText: '', genre: '', page: 1 })
  const [result, setResult] = useState({ status: 'loading', items: [], meta: null })
  const [options, setOptions] = useState(EMPTY_OPTIONS)
  const [reloadToken, setReloadToken] = useState(0)
  const prevSearchRef = useRef(query.searchText)

  useEffect(() => {
    const controller = new AbortController()
    getBookOptions({ signal: controller.signal })
      .then((data) => setOptions(data || EMPTY_OPTIONS))
      .catch(() => {})
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const searchChanged = prevSearchRef.current !== query.searchText
    prevSearchRef.current = query.searchText
    const delay = searchChanged && query.searchText !== '' ? SEARCH_DEBOUNCE_MS : 0

    const runFetch = () => {
      setResult((prev) => ({ ...prev, status: 'loading' }))
      listBooks({
        q: query.searchText,
        genre: query.genre,
        page: query.page,
        limit,
        signal: controller.signal,
      })
        .then(({ items, meta }) => {
          if (items.length === 0 && query.page > 1) {
            setQuery((prev) => ({ ...prev, page: prev.page - 1 }))
            return
          }
          setResult({
            status: items.length > 0 ? 'success' : 'empty',
            items,
            meta,
          })
        })
        .catch((error) => {
          if (error?.name !== 'AbortError') {
            setResult({ status: 'error', items: [], meta: null })
          }
        })
    }

    let timer = null
    if (delay > 0) {
      timer = setTimeout(runFetch, delay)
    } else {
      runFetch()
    }

    return () => {
      if (timer) clearTimeout(timer)
      controller.abort()
    }
  }, [query, limit, reloadToken])

  const setSearchText = useCallback((searchText) => {
    setQuery((prev) => ({ ...prev, searchText, page: 1 }))
  }, [])

  const setGenre = useCallback((genre) => {
    setQuery((prev) => ({ ...prev, genre, page: 1 }))
  }, [])

  const setPage = useCallback((page) => {
    setQuery((prev) => ({ ...prev, page }))
  }, [])

  const resetFilters = useCallback(() => {
    setQuery({ searchText: '', genre: '', page: 1 })
  }, [])

  const reload = useCallback(() => {
    setReloadToken((token) => token + 1)
  }, [])

  return {
    ...result,
    ...query,
    options,
    setSearchText,
    setGenre,
    setPage,
    resetFilters,
    reload,
  }
}
