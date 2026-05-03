import React from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { sendConnectionRequest } from '../config/api'
import useAuthUser from '../hooks/useAuthUser'
import { useToast } from '../contexts/ToastContext'
import { Button } from './ui/button'

const SendRequestButton = ({ targetUserId, message = '', onSuccess }) => {
  const { authUser } = useAuthUser()
  const queryClient = useQueryClient()
  const { addToast } = useToast()

  const mutation = useMutation({
    mutationFn: ({ recipientId, message }) => sendConnectionRequest(recipientId, message),
    onSuccess: (data) => {
      addToast('Connection request sent', 'success')
      queryClient.invalidateQueries(['user', targetUserId])
      queryClient.invalidateQueries(['connections'])
      if (onSuccess) onSuccess(data)
    },
    onError: (err) => {
      const msg = err?.response?.data?.message || 'Failed to send request'
      addToast(msg, 'error')
    }
  })

  if (!authUser) return null
  const authId = authUser?._id ?? authUser?.id
  if (String(authId) === String(targetUserId)) return null

  const handleSend = () => {
    mutation.mutate({ recipientId: targetUserId, message })
  }

  return (
    <Button onClick={handleSend} disabled={mutation.isLoading} className="rounded-full">
      {mutation.isLoading ? 'Sending...' : 'Connect'}
    </Button>
  )
}

export default SendRequestButton
