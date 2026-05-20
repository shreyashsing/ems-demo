/**
 * Utility functions for safe data rendering
 */

export function safeString(value: unknown, fallback: string = 'N/A'): string {
  if (value === null || value === undefined) {
    return fallback
  }
  return String(value)
}

export function safeNestedProperty<T>(
  obj: unknown,
  path: string,
  fallback: T
): T {
  if (!obj || typeof obj !== 'object') {
    return fallback
  }

  const keys = path.split('.')
  let result: unknown = obj

  for (const key of keys) {
    if (result && typeof result === 'object' && key in result) {
      result = (result as Record<string, unknown>)[key]
    } else {
      return fallback
    }
  }

  return (result as T) ?? fallback
}

export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '')
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validateRequired(value: string): boolean {
  return value.trim().length > 0
}

export function validateLength(value: string, min: number, max: number): boolean {
  const length = value.trim().length
  return length >= min && length <= max
}
