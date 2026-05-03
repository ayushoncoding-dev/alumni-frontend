import React from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getConnections, acceptConnection, rejectConnection } from '../config/api'
import useAuthUser from '../hooks/useAuthUser'
import Navbar from '../components/Navbar'
import BottomNav from '../components/BottomNav'
import { useToast } from '../contexts/ToastContext'

const ConnectionRequests = () => {
  const { authUser } = useAuthUser()
  const queryClient = useQueryClient()
  const { addToast } = useToast()

  const { data, isLoading } = useQuery({
    queryKey: ['connections'],
    queryFn: async () => {
      const res = await getConnections()
      return res
    }
  })

  const acceptMut = useMutation({
    mutationFn: (id) => acceptConnection(id),
    onSuccess: () => {
      addToast('Accepted', 'success')
      queryClient.invalidateQueries(['connections'])
      queryClient.invalidateQueries(['user'])
    },
    onError: (err) => addToast(err?.response?.data?.message || 'Accept failed', 'error')
  })

  const rejectMut = useMutation({
    mutationFn: (id) => rejectConnection(id),
    onSuccess: () => {
      addToast('Rejected', 'success')
      queryClient.invalidateQueries(['connections'])
    },
    onError: (err) => addToast(err?.response?.data?.message || 'Reject failed', 'error')
  })

  const incoming = data?.incomingRequests || []

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-3xl mx-auto p-4">
        <h2 className="text-2xl font-bold mb-4">Connection Requests</h2>
        {isLoading ? (
          <div>Loading...</div>
        ) : incoming.length === 0 ? (
          <div className="text-gray-500">No incoming requests</div>
        ) : (
          <div className="space-y-3">
            {incoming.map((req) => (
              <div key={req._id} className="flex items-center justify-between p-4 bg-white rounded-lg shadow">
                <div className="flex items-center gap-3">
                  <img src={req.requester?.profilePhoto} alt="avatar" className="w-12 h-12 rounded-full object-cover" />
                  <div>
                    <div className="font-semibold">{req.requester?.name || req.requester?.email}</div>
                    {req.message && <div className="text-sm text-gray-500">{req.message}</div>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => acceptMut.mutate(req._id)} className="px-3 py-1 rounded bg-green-500 text-white">Accept</button>
                  <button onClick={() => rejectMut.mutate(req._id)} className="px-3 py-1 rounded bg-red-500 text-white">Reject</button>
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

export default ConnectionRequests
