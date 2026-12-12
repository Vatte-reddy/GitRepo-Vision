import { apiRequest } from './api.js'

export const getCurrentUser = () => apiRequest('/auth/me')
export const loginWithGitHub = () => { window.location.assign(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/auth/github`) }
export const logout = () => apiRequest('/auth/logout', { method: 'POST' })
