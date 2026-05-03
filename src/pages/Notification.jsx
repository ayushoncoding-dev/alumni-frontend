import React from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getNotifications, markNotificationRead, markAllNotificationsRead, getConnections, acceptConnection, rejectConnection } from '../config/api'
import Navbar from '../components/Navbar'
import BottomNav from '../components/BottomNav'
import { Card } from '../components/ui/card'
import { Button } from '../components/ui/button'

const LightBg = ({ children }) => (
  <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex justify-center py-6">
    <div className="w-full max-w-[420px] md:max-w-2xl px-4">{children}</div>
  </div>
)

const NotificationItem = ({ n, onMark }) => {
  return (
    <div className={`flex items-start justify-between gap-4 p-4 rounded-xl border ${n.isRead ? 'bg-white/60 border-white/40' : 'bg-white/80 border-blue-100'}`}>
      <div className="flex-1">
        <div className="text-sm font-medium text-gray-800 dark:text-gray-100">{n.type?.toUpperCase() || 'NOTICE'}</div>
        <div className="text-sm text-gray-600 dark:text-gray-300 mt-1">{n.text}</div>
        <div className="text-xs text-gray-400 mt-2">{new Date(n.createdAt).toLocaleString()}</div>
      </div>
      <div className="flex flex-col gap-2">
        {!n.isRead && (
          <Button size="sm" onClick={() => onMark(n._id || n.id)} className="bg-gradient-to-r from-green-500 to-green-600 text-white">Mark read</Button>
        )}
      </div>
    </div>
  )
}

export default function Notification() {
  const queryClient = useQueryClient()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await getNotifications()
      return res
    }
  })

  const { data: connectionsData, isLoading: conLoading } = useQuery({
    queryKey: ['connections'],
    queryFn: async () => {
      const res = await getConnections()
      return res
    },
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false
  })

  const incomingRequests = connectionsData?.incomingRequests || []

  const markRead = useMutation({
    mutationFn: (id) => markNotificationRead(id),
    onSuccess: () => queryClient.invalidateQueries(['notifications'])
  })

  const markAll = useMutation({
    mutationFn: () => markAllNotificationsRead(),
    onSuccess: () => queryClient.invalidateQueries(['notifications'])
  })

  const acceptMut = useMutation({
    mutationFn: (id) => acceptConnection(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['connections'])
      queryClient.invalidateQueries(['notifications'])
    }
  })

  const rejectMut = useMutation({
    mutationFn: (id) => rejectConnection(id),
    onSuccess: () => queryClient.invalidateQueries(['connections'])
  })

  const notifications = data?.notifications || []

  return (
    <LightBg>
      <Navbar />

      <Card className="rounded-3xl overflow-hidden shadow-2xl border-2 border-white/50 bg-white/80 backdrop-blur-sm">
        <div className="px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Notifications</h2>
            <p className="text-sm text-gray-500">Recent activity and updates</p>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={() => markAll.mutate()} size="sm" variant="ghost">Mark all read</Button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          { (isLoading || conLoading) && <div className="text-center text-gray-500">Loading...</div> }
          {isError && <div className="text-center text-red-500">Failed to load notifications.</div>}

          {/* Connection requests section */}
          <div>
            <h3 className="text-lg font-semibold mb-2">Connection Requests</h3>
            {incomingRequests.length === 0 ? (
              <div className="text-sm text-gray-500 mb-4">No incoming connection requests</div>
            ) : (
              <div className="space-y-3 mb-4">
                {incomingRequests.map((req) => (
                  <div key={req._id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                    <div className="flex items-center gap-3">
                      <img src={req.requester?.profilePhoto} alt="avatar" className="w-10 h-10 rounded-full object-cover" />
                      <div>
                        <div className="font-medium">{req.requester?.name || req.requester?.email}</div>
                        {req.message && <div className="text-sm text-gray-500">{req.message}</div>}
                        <div className="text-xs text-gray-400">{new Date(req.createdAt).toLocaleString()}</div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => acceptMut.mutate(req._id)} className="bg-green-500 text-white">Accept</Button>
                      <Button size="sm" onClick={() => rejectMut.mutate(req._id)} className="bg-red-500 text-white">Reject</Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notifications list */}
          {(!isLoading && notifications.length === 0) && (
            <div className="text-center text-gray-500 p-8">No notifications</div>
          )}

          {notifications.map((n) => (
            <NotificationItem key={n._id || n.id} n={n} onMark={(id) => markRead.mutate(id)} />
          ))}
        </div>
      </Card>

      <BottomNav active="profile" />
    </LightBg>
  )
}
