import React from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getAllUsers, banUser, unbanUser } from '../config/api'
import Navbar from '../components/Navbar'
import BottomNav from '../components/BottomNav'

const AdminUsers = () => {
  const queryClient = useQueryClient()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: async () => {
      const res = await getAllUsers()
      // API returns { users: [...] }
      return res.users || res
    },
  })

  const banMut = useMutation({ mutationFn: (id) => banUser(id), onSuccess: () => queryClient.invalidateQueries(['admin', 'users']) })
  const unbanMut = useMutation({ mutationFn: (id) => unbanUser(id), onSuccess: () => queryClient.invalidateQueries(['admin', 'users']) })

  if (isLoading) return <div className="p-6">Loading users...</div>
  if (isError) return <div className="p-6 text-red-600">Failed to load users.</div>

  const users = Array.isArray(data) ? data : []

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <main className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">Admin — Manage Users</h1>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-sm text-gray-500">
                  <th className="py-2">Name</th>
                  <th className="py-2">Email</th>
                  <th className="py-2">Role</th>
                  <th className="py-2">Banned</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id || u.id} className="border-t border-gray-100">
                    <td className="py-3">{u.name}</td>
                    <td className="py-3">{u.email}</td>
                    <td className="py-3">{u.role}</td>
                    <td className="py-3">{u.banned ? 'Yes' : 'No'}</td>
                    <td className="py-3">
                      {u.role !== 'admin' && (
                        u.banned ? (
                          <button onClick={() => unbanMut.mutate(u._id || u.id)} disabled={unbanMut.isLoading} className="px-3 py-1 rounded-md bg-green-600 text-white">Unban</button>
                        ) : (
                          <button onClick={() => banMut.mutate(u._id || u.id)} disabled={banMut.isLoading} className="px-3 py-1 rounded-md bg-red-600 text-white">Ban</button>
                        )
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      <BottomNav active="" />
    </div>
  )
}

export default AdminUsers
