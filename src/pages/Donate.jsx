import React, { useState } from 'react'
import Navbar from '../components/Navbar'
import BottomNav from '../components/BottomNav'
import { useToast } from '../contexts/ToastContext'

const Donate = () => {
  const [amount, setAmount] = useState('')
  const [message, setMessage] = useState('')
  const { addToast } = useToast()

  const handleDonate = (e) => {
    e.preventDefault()
    const num = Number(amount)
    if (!num || num <= 0) {
      addToast('Please enter a valid amount', 'error')
      return
    }

    // Frontend-only: simulate donation success
    addToast(`Thank you! Donation of ₹${num.toFixed(2)} received.`, 'success')
    setAmount('')
    setMessage('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <Navbar />
      <main className="max-w-2xl mx-auto p-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow p-6 border border-gray-100 dark:border-gray-700">
          <h1 className="text-2xl font-bold mb-2">Donate for College</h1>
          <p className="text-gray-600 dark:text-gray-300 mb-4">Support your alma mater — enter any amount you'd like to donate.</p>

          <form onSubmit={handleDonate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Amount (₹)</label>
              <input type="number" min="1" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Enter amount" className="w-full rounded-xl p-3 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Message (optional)</label>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Add a short message or dedication" className="w-full rounded-xl p-3 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white" rows={4}></textarea>
            </div>

            <div className="flex items-center gap-3">
              <button type="submit" className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-amber-500 text-white font-semibold rounded-xl shadow">Donate</button>
              <button type="button" onClick={() => { setAmount(''); setMessage('') }} className="px-4 py-2 border rounded-xl">Reset</button>
            </div>

            <div className="text-sm text-gray-500">This is a frontend-only demo. Integrate a payment gateway to accept real donations.</div>
          </form>
        </div>
      </main>
      <BottomNav active="" />
    </div>
  )
}

export default Donate
