'use client'

import { useState, useEffect } from 'react'
import { api } from '../api'

interface UseApiState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

/**
 * Custom hook for API calls with loading and error states
 *
 * @example
 * const { data, loading, error } = useApi<User>('/api/user')
 */
export function useApi<T>(endpoint: string, autoFetch = true): UseApiState<T> & { refetch: () => Promise<void> } {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState<boolean>(autoFetch)
  const [error, setError] = useState<string | null>(null)

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      const result = await api.get<T>(endpoint)
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      console.error('API Error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (autoFetch) {
      fetchData()
    }
  }, [endpoint, autoFetch])

  return { data, loading, error, refetch: fetchData }
}
