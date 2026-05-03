import React from 'react'
import { Navigate } from 'react-router-dom'
import useAuthUser from '../hooks/useAuthUser'

const ProtectedRoute = ({ children }) => {
  const { isLoading, authUser } = useAuthUser()

  if (isLoading) return null

  if (!authUser) return <Navigate to="/login" replace />

  return children
}

export default ProtectedRoute
