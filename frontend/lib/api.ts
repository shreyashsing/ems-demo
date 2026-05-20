const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface ApiError {
  message: string
  status?: number
}

class ApiService {
  private baseUrl: string

  constructor(baseUrl: string) {
    if (!baseUrl.startsWith('https://') && !baseUrl.includes('localhost')) {
      console.warn('Warning: API URL should use HTTPS in production')
    }
    this.baseUrl = baseUrl
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const error: ApiError = {
        message: 'Something went wrong',
        status: response.status,
      }

      try {
        const errorData = await response.json()
        error.message = errorData?.message || error.message
      } catch {
        // Use default error message
      }

      throw error
    }

    return response.json()
  }

  async get<T>(endpoint: string): Promise<T> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      return this.handleResponse<T>(response)
    } catch (error) {
      console.error('API GET Error:', error)
      throw error
    }
  }

  async post<T>(endpoint: string, data: unknown): Promise<T> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      return this.handleResponse<T>(response)
    } catch (error) {
      console.error('API POST Error:', error)
      throw error
    }
  }

  async put<T>(endpoint: string, data: unknown): Promise<T> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      return this.handleResponse<T>(response)
    } catch (error) {
      console.error('API PUT Error:', error)
      throw error
    }
  }

  async delete<T>(endpoint: string): Promise<T> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      return this.handleResponse<T>(response)
    } catch (error) {
      console.error('API DELETE Error:', error)
      throw error
    }
  }
}

export const api = new ApiService(API_BASE_URL)
export type { ApiError }
