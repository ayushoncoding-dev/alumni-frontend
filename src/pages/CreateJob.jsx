import React, { useState } from 'react'
import Navbar from '../components/Navbar'
import BottomNav from '../components/BottomNav'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'
import { useMutation } from '@tanstack/react-query'
import { createJob } from '../config/api'

function Toast({ message, type = 'info', onClose }) {
  if (!message) return null
  return (
    <div className="fixed top-6 right-4 z-50">
      <div className={`px-4 py-2 rounded shadow ${type === 'error' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'}`}>
        <div className="flex items-center gap-3">
          <div className="flex-1">{message}</div>
          <button onClick={onClose} className="text-sm opacity-80">Close</button>
        </div>
      </div>
    </div>
  )
}

const CreateJob = () => {
  const [title, setTitle] = useState('')
  const [company, setCompany] = useState('')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [toast, setToast] = useState({ message: '', type: 'info' })

  const mutation = useMutation({
    mutationFn: async (payload) => {
      // createJob expects form data or JSON depending on backend
      return await createJob(payload)
    },
    onSuccess: (data) => {
      setToast({ message: 'Job posted successfully', type: 'success' })
      // clear form
      setTitle('')
      setCompany('')
      setLocation('')
      setDescription('')
    },
    onError: (err) => {
      setToast({ message: err?.response?.data?.message || 'Failed to post job', type: 'error' })
    }
  })

  const validate = () => {
    if (!title.trim()) return 'Job title is required'
    if (!company.trim()) return 'Company is required'
    if (!location.trim()) return 'Location is required'
    if (!description.trim()) return 'Description is required'
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const err = validate()
    if (err) {
      setToast({ message: err, type: 'error' })
      return
    }

    // Prepare payload: use plain object (createJob will send it)
    const payload = { title, company, location, description }
    mutation.mutate(payload)
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '' })} />
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 pt-4 pb-36">
        <Card className="rounded-2xl mb-4">
          <CardHeader>
            <div className="text-xs bg-blue-100 text-blue-700 inline-block px-2 py-1 rounded-full">Recruitment Portal</div>
            <CardTitle className="mt-2">Empower the <span className="text-blue-600">Next Generation</span> of Leaders.</CardTitle>
            <div className="text-sm text-slate-600 mt-2">Hire through our alumni network to find vetted talent who already understand your culture.</div>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <Card className="p-4">
            <div className="text-sm font-semibold">12K+ Active Alumni</div>
          </Card>
          <Card className="p-4">
            <div className="text-sm font-semibold">450+ Partner Firms</div>
          </Card>
        </div>

        <Card className="rounded-2xl mb-4 overflow-hidden">
         <img
  src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d"
  alt="job banner"
  className="w-full h-40 object-cover rounded-2xl"
/>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Job Title</label>
            <Input placeholder="e.g. Senior Product Designer" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Company</label>
            <Input placeholder="e.g. Acme Industries" value={company} onChange={(e) => setCompany(e.target.value)} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Location</label>
            <Input placeholder="City, Country or Remote" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Job Description</label>
            <textarea
              maxLength={2000}
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border p-3 text-sm bg-white"
              placeholder="Describe the role, responsibilities, and requirements"
            />
            <div className="text-xs text-slate-500 mt-1">{description.length}/2000</div>
          </div>

          <div className="pt-2">
            <Button type="submit" disabled={mutation.isLoading}>
              {mutation.isLoading ? 'Posting…' : 'Post Job Opportunity'}
            </Button>
          </div>
        </form>

        <div className="mt-6 space-y-3">
          <Card className="p-4">
            <div className="text-sm">Listing will be reviewed before publishing</div>
          </Card>
          <Card className="p-4">
            <div className="text-sm">Clear and concise descriptions attract better candidates. Highlight responsibilities and expectations.</div>
          </Card>
        </div>

      </main>

      <BottomNav active="jobs" />
    </div>
  )
}

export default CreateJob
