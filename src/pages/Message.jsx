import React, { useEffect, useState, useRef } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createMessage, getMessages, getUser, getConnections } from '../config/api'
import { useParams, useNavigate } from 'react-router-dom'
import useAuthUser from '../hooks/useAuthUser'
import Navbar from '../components/Navbar'
import BottomNav from '../components/BottomNav'
import { Card } from '../components/ui/card'
import { Button } from '../components/ui/button'

const LightBg = ({ children }) => (
  <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex justify-center py-6">
    <div className="w-full max-w-[420px] md:max-w-2xl px-4">{children}</div>
  </div>
)

export default function Message() {
  const { otherUserId: paramId } = useParams()
  const navigate = useNavigate()
  const { isLoading: authLoading, authUser } = useAuthUser()
  const [otherUserId, setOtherUserId] = useState(paramId || '')
  const [text, setText] = useState('')
  const [connections, setConnections] = useState([])
  const [liveMessages, setLiveMessages] = useState([])
  const [socketConnected, setSocketConnected] = useState(false)
  const [otherTyping, setOtherTyping] = useState(false)
  const socketRef = useRef(null)
  const authUserRef = useRef(null)
  const queryClient = useQueryClient()
  const containerRef = useRef(null)
  const messagesEndRef = useRef(null)
  const scrolledOnceRef = useRef(false)
  const inputRef = useRef(null)
  const typingTimeoutRef = useRef(null)

  useEffect(() => {
    setOtherUserId(paramId || '')
  }, [paramId])

  // keep a stable ref to latest authUser to avoid re-creating socket on every render
  useEffect(() => {
    authUserRef.current = authUser
  }, [authUser])

  // load connections for left pane when not viewing a specific chat
  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await getConnections()
        if (mounted) {
          setConnections(res.friends || [])
          try { console.debug('connections loaded', res.friends || []) } catch (e) {}
        }
      } catch (e) {
        // ignore
      }
    })()
    return () => { mounted = false }
  }, [])

  const { data, refetch } = useQuery({
    queryKey: ['messages', otherUserId],
    enabled: !!otherUserId,
    queryFn: async () => {
      const res = await getMessages({ otherUserId })
      return res
    }
  })

  const { data: otherUserData } = useQuery({
    queryKey: ['user', otherUserId],
    // only fetch from API when we don't already have the user in `connections`
    enabled: !!otherUserId && !connections.some(c => String(c._id) === String(otherUserId)),
    queryFn: async () => {
      const res = await getUser(otherUserId)
      return res
    }
  })

  const sendMut = useMutation({
    mutationFn: ({ receiverId, text }) => createMessage({ receiverId, text }),
    onSuccess: () => {
      setText('')
      refetch()
    }
  })

  const messages = data?.messages || []
  useEffect(() => { setLiveMessages(messages) }, [messages])

  useEffect(() => {
    // debug: log messages and current user to help troubleshoot missing incoming messages
    try {
      // eslint-disable-next-line no-console
      console.debug('MessageView debug — liveMessages:', liveMessages, 'authUser:', authUser)
    } catch (e) {}
  }, [liveMessages, authUser])

  // attempt websocket connection for realtime messages (dynamic import)
  useEffect(() => {
    let mounted = true
    const setup = async () => {
      try {
        const token = localStorage.getItem('token')
        const API = import.meta.env.VITE_API_URL
        if (!token) return
        const { io } = await import('socket.io-client')
        // Socket server lives at the same host but NOT under the `/api` prefix.
        // If VITE_API_URL ends with `/api`, strip it to build the socket URL.
        const socketBase = API?.replace(/\/api\/?$/, '') || ''
        if (socketBase.includes('5173') || socketBase === '' ) {
          console.warn('VITE_API_URL may be misconfigured (points to dev server). Set VITE_API_URL to your backend API, e.g. http://localhost:5000/api')
        }
        const socket = io(socketBase, { auth: { token }, withCredentials: true })
        socketRef.current = socket
        socket.on('connect', () => { if (mounted) setSocketConnected(true) })
        socket.on('disconnect', () => { if (mounted) setSocketConnected(false) })
        socket.on('connect', () => {
          try { console.debug('client socket connected', { socketId: socket.id, authUser: authUserRef.current }) } catch (e) {}
        })
        socket.on('privateMessage', (payload) => {
          if (!mounted) return
          try { console.debug('socket privateMessage got', payload, { otherUserId, authUser: authUserRef.current }) } catch (e) {}
          // append if the message is between the current auth user and the otherUserId
          const myId = authUserRef.current?._id || authUserRef.current?.id || null
          const sId = String(payload.senderId)
          const rId = String(payload.receiverId)
          const oId = String(otherUserId)
          const isBetween = (sId === oId && rId === String(myId)) || (rId === oId && sId === String(myId))
          if (isBetween) {
            setLiveMessages((m) => {
              // avoid duplicate if same _id already present
              if (payload._id && m.some(x => String(x._id) === String(payload._id))) return m
              try { console.debug('appending privateMessage', { payload }) } catch (e) {}
              return [...m, payload]
            })
            // if user is near bottom, scroll
            try {
              const el = containerRef.current
              if (el) {
                const nearBottom = el.scrollHeight - (el.scrollTop + el.clientHeight) < 150
                if (nearBottom) messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
              }
            } catch (e) {}
          }
        })
        socket.on('privateMessageSent', (payload) => {
          if (!mounted) return
          try { console.debug('socket privateMessageSent', payload, { otherUserId, authUser: authUserRef.current }) } catch (e) {}
          // only append sent messages that belong to current conversation
          const myId = authUserRef.current?._id || authUserRef.current?.id || null
          const sId = String(payload.senderId)
          const rId = String(payload.receiverId)
          const oId = String(otherUserId)
          const isBetween = (sId === oId && rId === String(myId)) || (rId === oId && sId === String(myId))
          if (isBetween) {
            setLiveMessages((m) => {
              if (payload._id && m.some(x => String(x._id) === String(payload._id))) return m
              try { console.debug('appending privateMessageSent', { payload }) } catch (e) {}
              return [...m, payload]
            })
          }
        })
        socket.on('typing', ({ from, isTyping }) => {
          if (!mounted) return
          if (from === otherUserId) {
            setOtherTyping(isTyping)
          }
        })
      } catch (e) {
        // dynamic import failed or connection failed — ignore and fall back to API
      }
    }
    setup()
    return () => {
      mounted = false
      try { socketRef.current?.disconnect() } catch (_) {}
    }
  }, [otherUserId, authUser])

  // scroll to bottom when messages update (initially + near-bottom)
  useEffect(() => {
    try {
      if (!scrolledOnceRef.current && liveMessages.length > 0) {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
        scrolledOnceRef.current = true
        return
      }
      // if user is near bottom, auto-scroll for new incoming messages
      const el = containerRef.current
      if (el) {
        const nearBottom = el.scrollHeight - (el.scrollTop + el.clientHeight) < 150
        if (nearBottom) messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
      }
    } catch (e) {}
  }, [liveMessages])
  // derive a usable `otherUser` object: prefer API result, fall back to connections list
  const otherUser = otherUserData?.user || connections.find(c => String(c._id) === String(otherUserId)) || null

  // avoid noisy logs when API returns 404 — only log unexpected errors
  // console.log(otherUserData)

  return (
    <LightBg>
      <Navbar />
      <Card className="rounded-3xl overflow-hidden shadow-2xl border-2 border-white/50 bg-white/80 backdrop-blur-sm">
        <div className="px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Messages</h2>
            <p className="text-sm text-gray-500">Send and view conversation with a user</p>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {!otherUserId ? (
            <div>
              <h3 className="text-lg font-semibold mb-3">Your Connections</h3>
              {connections.length === 0 ? (
                <div className="text-sm text-gray-500">No connections yet</div>
              ) : (
                <div className="space-y-2">
                  {connections.map((c) => (
                    <div key={c._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <button onClick={() => navigate(`/messages/${c._id}`)} className="flex items-center gap-3 text-left flex-1">
                        <img src={c.profilePhoto} alt="avatar" className="w-10 h-10 rounded-full object-cover" />
                        <div>
                          <div className="font-medium">{c.name || c.email}</div>
                          <div className="text-sm text-gray-400">{c.company || ''}</div>
                        </div>
                      </button>
                      <div>
                        <button onClick={() => removeMut.mutate(c._id)} className="px-3 py-1 rounded bg-red-500 text-white">Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="p-0">
                <div className="flex flex-col h-[60vh]">
                  <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <button onClick={() => navigate('/messages')} className="px-3 py-1 rounded bg-gray-200">Back</button>
                  <img src={otherUser?.profilePhoto || undefined} alt="avatar" className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <div className="font-semibold">{otherUser?.name || otherUser?.email || 'User'}</div>
                    <div className="text-sm text-gray-500">Conversation</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {/* socket status indicator */}
                  <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${socketConnected ? 'bg-green-500' : 'bg-red-400'}`} />
                    <span className="text-xs text-gray-500">{socketConnected ? 'Live' : 'Offline'}</span>
                  </div>
                  <Button onClick={() => refetch()} size="sm">Refresh</Button>
                </div>
                  </div>

                  <div ref={containerRef} className="flex-1 overflow-auto space-y-3 px-1 flex flex-col">
                    {liveMessages.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center text-gray-600">
                        <div className="text-lg font-semibold mb-2">Start the conversation</div>
                        <div className="text-sm mb-4">Be the first to send a message — keep it professional and friendly.</div>
                        <div className="flex gap-2">
                          <button onClick={() => { setText('Hi, great to connect — would you like to chat about opportunities?'); try { inputRef.current?.focus() } catch {} }} className="px-3 py-1 rounded bg-gray-100">Use suggested</button>
                          <button onClick={() => inputRef.current?.focus()} className="px-3 py-1 rounded bg-blue-600 text-white">Write now</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {otherTyping && (
                          <div className="text-sm text-gray-500 mb-1">Typing...</div>
                        )}
                        {liveMessages.map((m, idx) => {
                        const mine = authUser && String(m.senderId) === String(authUser._id)
                        return (
                          <div key={`${m._id || idx}`} className={`p-3 max-w-[80%] ${mine ? 'self-end items-end text-right' : 'self-start items-start text-left'}`}>
                            <div className={`inline-block px-4 py-2 rounded-lg shadow-sm ${mine ? 'bg-blue-600 text-white rounded-br-xl rounded-tl-xl' : 'bg-gray-100 text-gray-800 rounded-bl-xl rounded-tr-xl'}`}>
                              <div className="text-sm font-medium break-words">{m.text}</div>
                              <div className="text-xs text-gray-300 mt-1">{mine ? new Date(m.createdAt).toLocaleTimeString() : new Date(m.createdAt).toLocaleTimeString()}</div>
                            </div>
                          </div>
                        )
                        })}
                      </>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  <div className="mt-3">
                    <form onSubmit={(e) => { e.preventDefault(); if (!otherUserId || !text) return; const s = socketRef.current; if (s && s.connected) { s.emit('privateMessage', { receiverId: otherUserId, text }); setText(''); try { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }) } catch (e) {} } else { sendMut.mutate({ receiverId: otherUserId, text }) } }} className="flex gap-2 items-center">
                      <input ref={inputRef} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..." className="flex-1 rounded-full p-3 border" />
                      <Button type="submit" disabled={sendMut.isLoading}>{sendMut.isLoading ? 'Sending...' : 'Send'}</Button>
                    </form>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </Card>
      <BottomNav active="home" />
    </LightBg>
  )
}
