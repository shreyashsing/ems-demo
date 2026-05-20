/**
 * Common types for the EMS Frontend (future use)
 */

export interface User {
  id: string
  email: string
  name: string
  role: 'admin' | 'employee'
  createdAt: string
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

export interface Task {
  id: string
  title: string
  description: string
  status: 'pending' | 'in-progress' | 'completed'
  assignedTo?: string
  createdAt: string
  updatedAt: string
}

export interface Project {
  id: string
  name: string
  description: string
  status: 'active' | 'archived'
  createdAt: string
}

export type TaskStatus = 'todo' | 'in_progress' | 'done'

export interface PopulatedUser {
  _id: string
  name: string
  email: string
  role?: string
}

export interface PopulatedProject {
  _id: string
  name: string
}

export interface BackendTask {
  _id: string
  title: string
  description: string
  status: TaskStatus
  assigned_to: PopulatedUser
  project_id: PopulatedProject
  created_by: PopulatedUser
  created_at: string
  createdAt: string
  updatedAt: string
}
