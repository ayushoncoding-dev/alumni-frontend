import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, User, Mail, Calendar, Lock, Briefcase, GraduationCap } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Select } from '../components/ui/select'
import { Card } from '../components/ui/card'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { signup } from '@/config/api'

const years = Array.from({ length: 20 }).map((_, i) => new Date().getFullYear() - i)

const RegisterPage = () => {
  const [signUpData, setSignUpData] = useState({
    name: "",
    email: "",
    year: "",
    password: "",
    role: "student",
  })

  const [message, setMessage] = useState(null)
  const [messageType, setMessageType] = useState("")
  const [hoveredRole, setHoveredRole] = useState(null)

  const queryCleint = useQueryClient();
  const navigate = useNavigate();

  const { mutate: signupMutation, isPending, error } = useMutation({
    mutationFn: signup,
    onSuccess: () => {
      queryCleint.invalidateQueries({ queryKey: ["authUser"] })
      setMessage('Account created successfully')
      setMessageType('success')
      setSignUpData({ name: "", email: "", year: "", password: "", role: "student" })
      // show success briefly then navigate to login
      setTimeout(() => {
        setMessage(null)
        navigate('/login', { state: { message: 'Account created successfully', messageType: 'success' } })
      }, 2000)
    },
    onError: (err) => {
      const msg = err?.response?.data?.message || err?.message || 'Signup failed'
      setMessage(msg)
      setMessageType('error')
      setTimeout(() => setMessage(null), 5000)
    }
  })

  const handleSignup = (e) => {
    e.preventDefault()
    console.log("Sending signup data")
    signupMutation(signUpData);
  }

  return (
    <div className="min-h-screen bg-white flex items-start md:items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-md md:max-w-3xl lg:max-w-4xl mx-auto">
        <Card className="rounded-3xl">
          <div className="p-5 sm:p-6 md:p-6">
            <div className="flex items-center justify-between">
              <button aria-label="Back" className="p-2 rounded-md text-slate-600 hover:bg-accent">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary" />
                <span className="w-2 h-2 rounded-full bg-slate-200" />
                <span className="w-2 h-2 rounded-full bg-slate-200" />
              </div>
            </div>

            <div className="mt-4">
              <h1 className="text-2xl font-extrabold">Join the Community</h1>
              <p className="text-sm text-muted-foreground mt-1">Select your role to get started.</p>
            </div>

            {message && (
              <div className={`mt-4 p-3 rounded-md ${messageType === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                {message}
              </div>
            )}

            <div className="mt-4 space-y-3 md:mt-5 md:space-y-4">
              <button type="button" onClick={() => setSignUpData(p => ({ ...p, role: 'student' }))} className={`w-full text-left p-4 rounded-xl flex items-start gap-3 ${signUpData.role === 'student' ? 'border-2 border-primary bg-primary/10' : 'border bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-white">
                  <GraduationCap className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold">I am a Student</div>
                      <div className="text-sm text-muted-foreground">Find mentorship, internships, and connect with seniors.</div>
                    </div>
                    <div>
                      {signUpData.role === 'student' && <Check className="w-6 h-6 text-primary" />}
                    </div>
                  </div>
                </div>
              </button>

              <button type="button" onClick={() => setSignUpData(p => ({ ...p, role: 'alumni' }))} className={`w-full text-left p-4 rounded-xl flex items-start gap-3 ${signUpData.role === 'alumni' ? 'border-2 border-primary bg-primary/10' : 'border bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-white">
                  <Briefcase className="w-5 h-5 text-slate-700" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold">I am an Alumni</div>
                      <div className="text-sm text-muted-foreground">Mentor juniors, give back, and expand your network.</div>
                    </div>
                    <div>
                      {signUpData.role === 'alumni' && <Check className="w-6 h-6 text-primary" />}
                    </div>
                  </div>
                </div>
              </button>

              <button type="button" onClick={() => setSignUpData(p => ({ ...p, role: 'admin' }))} className={`w-full text-left p-4 rounded-xl flex items-start gap-3 ${signUpData.role === 'admin' ? 'border-2 border-primary bg-primary/10' : 'border bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-white">
                  <User className="w-5 h-5 text-red-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold">I am an Admin</div>
                      <div className="text-sm text-muted-foreground">Manage users, oversee platform, and ensure quality.</div>
                    </div>
                    <div>
                      {signUpData.role === 'admin' && <Check className="w-6 h-6 text-primary" />}
                    </div>
                  </div>
                </div>
              </button>
            </div>

            <div className="mt-6 text-center">
              <div className="inline-block px-3 py-1 rounded-full bg-slate-50 text-xs text-muted-foreground">BASIC DETAILS</div>
            </div>

            <form className="mt-4 space-y-4 pb-28 md:pb-0" onSubmit={handleSignup}>
              <div>
                <label className="block text-sm font-medium mb-2">Full Name</label>
                <Input placeholder="John Doe" value={signUpData.name} onChange={(e) => setSignUpData(p => ({ ...p, name: e.target.value }))} icon={<User className="w-5 h-5" />} />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium">Institutional Email</label>
                  <span className="text-xs text-primary">(College ID preferred)</span>
                </div>
                <Input placeholder="rollno@college.edu" value={signUpData.email} onChange={(e) => setSignUpData(p => ({ ...p, email: e.target.value }))} icon={<Mail className="w-5 h-5" />} />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Graduation Year</label>
                <Select value={signUpData.year} onChange={(e) => setSignUpData(p => ({ ...p, year: e.target.value }))} icon={<Calendar className="w-5 h-5" />}>
                  <option value="">Select Year</option>
                  {years.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Password</label>
                <Input placeholder="Create a password" type="password" value={signUpData.password} onChange={(e) => setSignUpData(p => ({ ...p, password: e.target.value }))} icon={<Lock className="w-5 h-5" />} />
              </div>
              <div className="mt-4">
              <Button type="submit" className="w-full" disabled={isPending}>{isPending ? 'Creating...' : 'Continue →'}</Button>
            </div>
            </form>

            

            <div className="mt-4 text-center text-sm text-muted-foreground">
              Already have an account? <Link to="/login" className="text-primary font-medium">Log in</Link>
            </div>
          </div>
        </Card>

        {/* removed sticky mobile button per request */}
      </div>
    </div>
  )
}

export default RegisterPage