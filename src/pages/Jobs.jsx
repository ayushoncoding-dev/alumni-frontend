import React, { useState, useMemo } from 'react'
import Navbar from '../components/Navbar'
import BottomNav from '../components/BottomNav'
import SearchBar from '../components/SearchBar'
import JobCard from '../components/JobCard'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getAllJob, applyJob, withdrawApplication } from '../config/api'
import { Card } from '../components/ui/card'

function Toast({ message, type = 'info', onClose }) {
  if (!message) return null
  return (
    <div className="fixed top-6 right-4 z-50 animate-pulse">
      <div className={`px-6 py-3 rounded-xl shadow-2xl backdrop-blur-sm border-2 ${
        type === 'error' 
          ? 'bg-gradient-to-r from-red-500 to-red-600 text-white border-red-400' 
          : 'bg-gradient-to-r from-green-500 to-green-600 text-white border-green-400'
      }`}>
        <div className="flex items-center gap-3">
          <div className="flex-1 font-semibold">{message}</div>
          <button onClick={onClose} className="text-sm opacity-80 hover:opacity-100 transition-opacity font-medium">Close</button>
        </div>
      </div>
    </div>
  )
}

const Skeleton = ({ className = '' }) => (
  <div className={`animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded-xl border-2 border-gray-200 ${className}`} />
)

const Jobs = () => {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState({ message: '', type: 'info' })
  const [appliedSet, setAppliedSet] = useState(() => new Set())
  const [appliedMap, setAppliedMap] = useState(() => ({})) // jobId -> applicationId

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['jobs', search],
    queryFn: async () => {
      // Pass search to backend via getAllJob(q) so server handles filtering
      const res = await getAllJob(search && String(search).trim())
      return res
    },
    onError: (err) => setToast({ message: err?.response?.data?.message || 'Failed to load jobs', type: 'error' })
  })

  const jobs = useMemo(() => {
    // backend returns array or { jobs: [] }
    if (!data) return []
    console.log('getAllJob response:', data)
    if (Array.isArray(data)) return data
    if (Array.isArray(data.results)) return data.results
    if (Array.isArray(data.jobs)) return data.jobs
    if (Array.isArray(data.data)) return data.data
    return []
  }, [data])

  const applyMutation = useMutation({
    mutationFn: async ({ jobId, file }) => {
      return await applyJob(file || null, jobId)
    },
    // Do NOT optimistic-update applied state here; wait for server confirmation.
    onSuccess: (data, vars) => {
      const jobId = vars?.jobId
      const appId = data?.application?._id || data?.application?.id || data?.applicationId || data?.id
      if (jobId && appId) {
        setAppliedMap((m) => ({ ...m, [jobId]: appId }))
        setAppliedSet((s) => new Set([...s, jobId]))
      }
      setToast({ message: 'Applied successfully', type: 'success' })
      queryClient.invalidateQueries(['jobs'])
    },
    onError: (err, vars) => {
      const jobId = vars?.jobId
      setToast({ message: err?.response?.data?.message || 'Apply failed', type: 'error' })
      if (jobId) setAppliedSet((s) => {
        const copy = new Set(s)
        copy.delete(jobId)
        return copy
      })
    }
  })

  const withdrawMutation = useMutation({
    mutationFn: (applicationId) => withdrawApplication(applicationId),
    onSuccess: (data, applicationId) => {
      // remove mapping and applied flag
      setAppliedMap((m) => {
        const copy = { ...m }
        for (const k of Object.keys(copy)) {
          if (copy[k] === applicationId) delete copy[k]
        }
        return copy
      })
      setAppliedSet((s) => {
        const copy = new Set([...s])
        for (const [jobId, appId] of Object.entries(appliedMap)) {
          if (appId === applicationId) copy.delete(jobId)
        }
        return copy
      })
      setToast({ message: 'Application withdrawn', type: 'success' })
      queryClient.invalidateQueries(['jobs'])
    },
    onError: (err) => {
      setToast({ message: err?.response?.data?.message || 'Withdraw failed', type: 'error' })
    }
  })

  const handleSearchSubmit = () => {
    // per rules: backend may support query; otherwise trigger refetch
    refetch()
  }

  const handleApply = (jobId) => {
    if (!jobId) return
    // trigger hidden file input for resume selection
    setPendingJob(jobId)
    fileInputRef.current?.click()
  }

  const handleWithdraw = (applicationId) => {
    if (!applicationId) {
      setToast({ message: 'Withdraw feature coming soon', type: 'info' })
      return
    }
    if (!confirm('Withdraw your application?')) return
    withdrawMutation.mutate(applicationId)
  }

  const fileInputRef = React.useRef(null)
  const [pendingJob, setPendingJob] = React.useState(null)

  const onFileChange = (e) => {
    const f = e.target.files && e.target.files[0]
    if (!pendingJob) return
    applyMutation.mutate({ jobId: pendingJob, file: f })
    // reset
    setPendingJob(null)
    e.target.value = ''
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 pt-4 pb-36">
        <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '' })} />

        {/* Hero */}
        <div className="mb-6 bg-white/60 backdrop-blur-sm rounded-2xl p-6 border-2 border-white/50 shadow-xl">
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">Career Opportunities</h1>
          <p className="text-base text-gray-700 bg-gradient-to-r from-blue-50 to-purple-50 px-4 py-2 rounded-full inline-block border border-gray-200 font-medium">Connect with exclusive roles curated for our alumni network...</p>
        </div>

        {/* Search */}
        <div className="mb-6">
          <SearchBar value={search} onChange={setSearch} onSubmit={handleSearchSubmit} />
        </div>

        {/* Jobs list */}
        <div className="space-y-4">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-28 w-full rounded-2xl" />
              </div>
            ))
          ) : isError ? (
            <div className="text-center bg-red-50 border-2 border-red-200 rounded-xl p-6">
              <p className="text-red-600 font-semibold text-lg bg-red-100 px-4 py-2 rounded-full inline-block">Failed to load jobs.</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center bg-gray-50 border-2 border-gray-200 rounded-xl p-8">
              <p className="text-gray-500 text-lg font-medium bg-white px-4 py-2 rounded-full inline-block border border-gray-300">No job opportunities at the moment.</p>
            </div>
            ) : (
            jobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                onApply={handleApply}
                onWithdraw={handleWithdraw}
                applying={applyMutation.isLoading && applyMutation.variables?.jobId === job._id}
                applied={appliedSet.has(job._id) || !!job?.applied}
                applicationId={appliedMap[job._id] || job?.applicationId}
              />
            ))
          )}
        </div>

        {/* hidden file input for resume upload */}
        <input ref={fileInputRef} onChange={onFileChange} type="file" accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="hidden" />

      </main>
      <BottomNav active="jobs" />
    </div>
  )
}

export default Jobs
