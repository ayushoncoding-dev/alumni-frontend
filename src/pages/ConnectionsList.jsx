import React from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getConnections, removeConnection } from '../config/api'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import BottomNav from '../components/BottomNav'
import { useToast } from '../contexts/ToastContext'

const ConnectionsList = () => {
  const queryClient = useQueryClient()
  const { addToast } = useToast()

  const { data, isLoading } = useQuery({
    queryKey: ['connections'],
    queryFn: async () => {
      const res = await getConnections()
      return res
    }
  })

  const removeMut = useMutation({
    mutationFn: (id) => removeConnection(id),
    onSuccess: () => {
      addToast('Connection removed', 'success')
      queryClient.invalidateQueries(['connections'])
      queryClient.invalidateQueries(['user'])
    },
    onError: (err) => addToast(err?.response?.data?.message || 'Remove failed', 'error')
  })

  const friends = data?.friends || []

  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-3xl mx-auto p-4">
        <h2 className="text-2xl font-bold mb-4">Your Connections</h2>
        {isLoading ? (
          <div>Loading...</div>
        ) : friends.length === 0 ? (
          <div className="text-gray-500">No connections yet</div>
        ) : (
          <div className="space-y-3">
            {friends.map((f) => (
              <div key={f._id} className="flex items-center justify-between p-4 bg-white rounded-lg shadow">
                <button onClick={() => navigate(`/messages/${f._id}`)} className="flex items-center gap-3 text-left flex-1">
                  <img src={f.profilePhoto} alt="avatar" className="w-12 h-12 rounded-full object-cover" />
                  <div>
                    <div className="font-semibold">{f.name || f.email}</div>
                    <div className="text-sm text-gray-500">{f.company || ''}</div>
                  </div>
                </button>
                <div>
                  <button onClick={() => removeMut.mutate(f._id)} className="px-3 py-1 rounded bg-red-500 text-white">Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  )
}

export default ConnectionsList
