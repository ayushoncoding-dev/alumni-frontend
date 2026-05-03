import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'

const JobCard = ({ job, onApply, onWithdraw, applying, applied, applicationId }) => {
  const subtitle = job?.company || ''
  const shortDesc = job?.description ? (job.description.length > 160 ? job.description.slice(0, 157) + '...' : job.description) : ''

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gray-100 rounded-md overflow-hidden flex items-center justify-center">
              {job?.logo ? <img src={job.logo} alt={job.title} className="w-full h-full object-cover" /> : <div className="text-sm text-gray-500">{(job?.company || 'Co')[0]}</div>}
            </div>
            <div>
              <div className="font-semibold">{job?.title}</div>
              <div className="text-xs text-slate-500">{subtitle} • {job?.location}</div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            {job?.type && <Badge className="uppercase">{job.type}</Badge>}
            {applied ? (
              <Button size="sm" onClick={() => onWithdraw && applicationId && onWithdraw(applicationId)} disabled={applying || !applicationId}>
                {applying ? '...' : 'Withdraw'}
              </Button>
            ) : (
              <Button size="sm" onClick={() => onApply && onApply(job?._id)} disabled={applying}>
                {applying ? 'Applying...' : 'Apply'}
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <p className="text-sm text-slate-700 mb-2">{shortDesc}</p>
        <div className="flex gap-2 flex-wrap">
          {(job?.skills || []).map((s) => (
            <Badge key={s} className="px-2 py-1">{s}</Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export default JobCard
