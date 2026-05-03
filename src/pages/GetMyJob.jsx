import React, { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import BottomNav from '../components/BottomNav'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteJob } from '../config/api'
import { getMyPostedJob } from '../config/api'
import { Card, CardContent, CardHeader } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import JobCard from '../components/JobCard'

const Skeleton = ({ className = '' }) => (
  <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
)

const getApplicantCount = (job) => {
  if (!job) return 0
  // try common shapes returned by different APIs
  if (typeof job.applicantsCount === 'number') return job.applicantsCount
  if (typeof job.applicationsCount === 'number') return job.applicationsCount
  if (typeof job.applicationCount === 'number') return job.applicationCount
  if (Array.isArray(job.applicants)) return job.applicants.length
  if (Array.isArray(job.applications)) return job.applications.length
  if (typeof job.applied === 'number') return job.applied
  if (typeof job.appliedCount === 'number') return job.appliedCount
  return 0
}

const MyPostedJobs = () => {
  const queryClient = useQueryClient()
  const [toast, setToast] = React.useState({ message: '', type: 'info' })
  const navigate = useNavigate()

  const { data, isLoading, isError } = useQuery({ queryKey: ['myPostedJobs'], queryFn: getMyPostedJob })

  const deleteMutation = useMutation({ mutationFn: (id) => deleteJob(id), onSuccess: () => { queryClient.invalidateQueries(['myPostedJobs']); setToast({ message: 'Job deleted', type: 'success' }) }, onError: (err) => setToast({ message: err?.response?.data?.message || 'Delete failed', type: 'error' }) })

  // normalize jobs array from response
  const jobs = useMemo(() => {
    if (!data) return []
    if (Array.isArray(data)) return data
    if (Array.isArray(data.jobs)) return data.jobs
    if (Array.isArray(data.results)) return data.results
    if (Array.isArray(data.data)) return data.data
    return []
  }, [data])

  const stats = useMemo(() => {
    const activeListings = jobs.length
    const totalApplicants = jobs.reduce((sum, j) => sum + getApplicantCount(j), 0)
    // conditional: show hiresThisMonth only if provided at top-level or job-level aggregate
    const hiresThisMonth = data && (typeof data.hiresThisMonth === 'number' ? data.hiresThisMonth : null)
    return { activeListings, totalApplicants, hiresThisMonth }
  }, [jobs, data])

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <Navbar />

      <main className="max-w-[420px] mx-auto px-4 pt-6 pb-28">
        {/* Header / Hero */}
        <div className="mb-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold">My Posted Jobs</h1>
            <div className="flex items-center gap-3">
              <button aria-label="notifications" onClick={() => navigate('/notifications')} className="p-2 rounded-md hover:bg-slate-100">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
              </button>
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm text-gray-600">U</div>
            </div>
          </div>

          <div className="mt-3">
            <p className="text-sm text-slate-700">Manage your active listings and review applicants.</p>
            <div className="mt-3">
              <Button onClick={() => window.location.assign('/create-job')}>+ Post New Role</Button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <Card className="rounded-2xl p-3">
            <CardHeader>
              <div className="text-xs text-slate-500">Active</div>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-semibold">{isLoading ? <span className="inline-block w-10 h-6 bg-gray-200 rounded animate-pulse" /> : stats.activeListings}</div>
              <div className="text-xs text-slate-500">Listings</div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl p-3">
            <CardHeader>
              <div className="text-xs text-slate-500">Applicants</div>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-semibold">{isLoading ? <span className="inline-block w-12 h-6 bg-gray-200 rounded animate-pulse" /> : stats.totalApplicants}</div>
              <div className="text-xs text-slate-500">Total</div>
            </CardContent>
          </Card>

          {stats.hiresThisMonth !== null ? (
            <Card className="rounded-2xl p-3">
              <CardHeader>
                <div className="text-xs text-slate-500">Hires</div>
              </CardHeader>
              <CardContent>
                <div className="text-lg font-semibold">{stats.hiresThisMonth}</div>
                <div className="text-xs text-slate-500">This month</div>
              </CardContent>
            </Card>
          ) : (
            <div />
          )}
        </div>

        {/* Job list */}
        <div className="space-y-4">
          {/* Toast */}
          {toast.message && (
            <div className={`fixed top-6 right-4 z-50 ${toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'} px-4 py-2 rounded` }>
              <div className="flex items-center gap-3">
                <div className="flex-1">{toast.message}</div>
                <button onClick={() => setToast({ message: '' })} className="text-sm opacity-80">Close</button>
              </div>
            </div>
          )}
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-28 w-full rounded-2xl" />
              </div>
            ))
          ) : isError ? (
            <div className="text-center text-red-600">Failed to load your jobs.</div>
          ) : jobs.length === 0 ? (
            <div className="text-center text-slate-500 py-8">You have no posted jobs yet.</div>
          ) : (
            jobs.map((job) => (
              <div key={job._id}>
                <JobCard job={job} />
                <div className="mt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Badge className="px-2 py-1">{getApplicantCount(job)}</Badge>
                    <div className="text-sm text-slate-600">Applicants</div>
                    {/* show status breakdown badges if available */}
                    {job.applicationSummary && Object.keys(job.applicationSummary).length > 0 && (
                      <div className="flex items-center gap-2 ml-2">
                        {['applied', 'shortlisted', 'rejected', 'hired'].map((s) => {
                          const c = job.applicationSummary[s]
                          if (!c) return null
                          return (
                            <Badge key={s} className="px-2 py-1 capitalize">{s}: {c}</Badge>
                          )
                        })}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" onClick={() => setToast({ message: 'Edit job feature coming soon', type: 'info' })}>Edit</Button>
                    <Button size="sm" className="bg-red-50 text-red-600 hover:bg-red-100" onClick={() => {
                      if (!confirm('Delete this job? This action cannot be undone.')) return
                      deleteMutation.mutate(job._id)
                    }}>Delete</Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Archive link */}
        <div className="mt-6 text-sm">
          <button onClick={() => window.location.assign('/jobs?archived')} className="text-blue-600 hover:underline">View Archived Postings →</button>
        </div>

      </main>

      <BottomNav active={"jobs"} />
    </div>
  )
}

export default MyPostedJobs
