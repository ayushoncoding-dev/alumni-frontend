import React from 'react'
import { Navigate } from 'react-router-dom'
import useAuthUser from '../hooks/useAuthUser'

const AdminRoute = ({ children }) => {
  const { isLoading, authUser } = useAuthUser()

  if (isLoading) return null

  if (!authUser) return <Navigate to="/login" replace />

  if (authUser.role !== 'admin') return <Navigate to="/feed" replace />

  return children
}

export default AdminRoute
