import React, { useState, useEffect } from "react"
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs"
import { Card } from "../components/ui/card"
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { login } from "../config/api"

export default function LoginPage() {
	const [LoginData, setLoginData] = useState({

		email: "",

		password: "",

	})
	const [role, setRole] = useState("student")
	const [hoveredRole, setHoveredRole] = useState(null) // Track which role is being hovered
	const [showPassword, setShowPassword] = useState(false)

	const [message, setMessage] = useState(null)
	const [messageType, setMessageType] = useState("")


	const queryClient = useQueryClient();
	const location = useLocation();
	const navigate = useNavigate();
	const { mutate: LoginMutation, isLoading, error } = useMutation({
		mutationFn: login,
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: ["authUser"] })
			setMessage('Signed in successfully')
			setMessageType('success')
			// redirect to feed after successful login
			// if backend returned a token store it for socket auth
			if (data?.token) localStorage.setItem('token', data.token)
			navigate('/feed', { replace: true })
			setTimeout(() => setMessage(null), 5000)
		},
		onError: (err) => {
			const msg = err?.response?.data?.message || err?.message || 'Login failed'
			setMessage(msg)
			setMessageType('error')
			setTimeout(() => setMessage(null), 5000)
		}

	})

	const handleLogin = (e) => {
		e.preventDefault()
		LoginMutation({
			...LoginData,
			role
		})

		console.log("Sending login data");
		
	}

	useEffect(() => {
		if (location.state && location.state.message) {
			setMessage(location.state.message)
			setMessageType(location.state.messageType || 'success')
			setTimeout(() => setMessage(null), 5000)
			// clear the state so the message doesn't persist on navigation
			navigate(location.pathname, { replace: true, state: {} })
		}
	}, [location, navigate])



	return (
		<div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 flex items-center justify-center p-4 md:items-center">
			<div className="w-full max-w-md md:max-w-3xl lg:max-w-4xl mx-auto">
				<Card className="overflow-hidden md:rounded-3xl">
					<div className="p-5 md:p-6">
						<header className="flex items-center justify-between">
							<div className="flex items-center gap-3">
								<div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
									<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l9-5-9-5-9 5 9 5z" />
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l6.16-3.422A12.083 12.083 0 0118 20.5H6a12.083 12.083 0 00-.16-9.922L12 14z" />
									</svg>
								</div>
								<div>
									<div className="text-lg font-semibold">Alumni Connect</div>
									<div className="text-xs text-muted-foreground">Networking for engineers</div>
								</div>
							</div>
							<button aria-label="Toggle dark" className="p-2 rounded-md text-slate-600 hover:bg-accent">
								<svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
									<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
								</svg>
							</button>
						</header>

						<div className="mt-4 overflow-hidden">
							<div className="w-full h-40 sm:h-44 md:h-36 lg:h-32 bg-gradient-to-r from-blue-500 to-indigo-600 relative flex items-center justify-center rounded-t-3xl">
								<div className="absolute inset-0 bg-black/12 rounded-t-3xl" />
								<div className="relative z-10 text-center px-4">
									<h3 className="text-white text-sm md:text-base font-semibold">Empowering the next generation of engineers.</h3>
								</div>
							</div>
						</div>

						<main className="mt-4 text-center md:mt-5">
							<h2 className="text-2xl md:text-3xl font-extrabold">Welcome Back!</h2>
							<p className="text-sm text-muted-foreground mt-2">Please enter your details to sign in.</p>

							{message && (
								<div className={`mt-4 p-3 rounded-md ${messageType === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
									{message}
								</div>
							)}

							<div className="mt-4 md:mt-5 flex flex-col items-center gap-3">
								<Tabs defaultValue={role} onValueChange={(v) => setRole(v)}>
									<TabsList>
										<TabsTrigger 
											value="student" 
											className={`data-[state=active]:bg-white data-[state=inactive]:bg-slate-50 hover:bg-primary/10 ${hoveredRole === 'student' ? 'border-2 border-primary bg-primary/10' : 'border bg-slate-50 border-slate-200'}`}
											onMouseEnter={() => setHoveredRole('student')}
											onMouseLeave={() => setHoveredRole(null)}
										>
											Student
										</TabsTrigger>
										<TabsTrigger 
											value="alumni" 
											className={`data-[state=active]:bg-white data-[state=inactive]:bg-slate-50 hover:bg-primary/10 ${hoveredRole === 'alumni' ? 'border-2 border-primary bg-primary/10' : 'border bg-slate-50 border-slate-200'}`}
											onMouseEnter={() => setHoveredRole('alumni')}
											onMouseLeave={() => setHoveredRole(null)}
										>
											Alumni
										</TabsTrigger>
										<TabsTrigger 
											value="admin" 
											className={`data-[state=active]:bg-white data-[state=inactive]:bg-slate-50 hover:bg-primary/10 ${hoveredRole === 'admin' ? 'border-2 border-primary bg-primary/10' : 'border bg-slate-50 border-slate-200'}`}
											onMouseEnter={() => setHoveredRole('admin')}
											onMouseLeave={() => setHoveredRole(null)}
										>
											Admin
										</TabsTrigger>
									</TabsList>
								</Tabs>
								<div className="text-sm text-muted-foreground">Role: <span className="font-medium">{hoveredRole === 'student' ? 'Student' : hoveredRole === 'alumni' ? 'Alumni' : hoveredRole === 'admin' ? 'Admin' : role === 'student' ? 'Student' : role === 'alumni' ? 'Alumni' : 'Admin'}</span></div>
							</div>

							<form className="mt-4 space-y-3 md:space-y-4 text-left" onSubmit={handleLogin}>
								<div>
									<label className="block text-sm font-medium mb-2">
										{hoveredRole === 'student' ? 'Student Email' : hoveredRole === 'alumni' ? 'Alumni Email' : 'Email'}
									</label>
									<Input
										type="email"
										placeholder={hoveredRole === 'student' ? 'student@school.edu' : hoveredRole === 'alumni' ? 'alumni@university.edu' : 'you@school.edu'}
										value={LoginData.email}
										onChange={(e) => setLoginData({ ...LoginData, email: e.target.value })}
										icon={
											<svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
												<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 12H8m8 0a4 4 0 01-8 0" />
											</svg>
										}
									/>
								</div>

								<div>
									<div className="flex items-center justify-between mb-2">
										<label className="block text-sm font-medium">
											{hoveredRole === 'student' ? 'Student Password' : hoveredRole === 'alumni' ? 'Alumni Password' : hoveredRole === 'admin' ? 'Admin Password' : 'Password'}
										</label>
									</div>
									<div className="relative">
										<Input
											type={showPassword ? "text" : "password"}
											placeholder={hoveredRole === 'student' ? 'Enter student password' : hoveredRole === 'alumni' ? 'Enter alumni password' : hoveredRole === 'admin' ? 'Enter admin password' : 'Enter your password'}
											value={LoginData.password}
											onChange={(e) => setLoginData({ ...LoginData, password: e.target.value })}
											icon={
												<svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
													<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 11c1.657 0 3-1.343 3-3S13.657 5 12 5 9 6.343 9 8s1.343 3 3 3z" />
													<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5s8.268 2.943 9.542 7c-1.274 4.057-5.065 7-9.542 7S3.732 16.057 2.458 12z" />
												</svg>
											}
										/>
										<button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 px-2">
											{showPassword ? (
												<svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
													<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.269-2.943-9.543-7a9.956 9.956 0 012.223-3.69m3.26-2.284A9.969 9.969 0 0112 5c4.478 0 8.269 2.943 9.543 7a9.985 9.985 0 01-4.248 5.254" />
													<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3l18 18" />
												</svg>
											) : (
												<svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
													<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5s8.268 2.943 9.542 7c-1.274 4.057-5.065 7-9.542 7S3.732 16.057 2.458 12z" />
													<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
												</svg>
											)}
										</button>
									</div>
								</div>

								<div className="flex items-center justify-between">
									<div />
									<a href="#" className="text-sm text-primary hover:underline">Forgot Password?</a>
								</div>

								<div>
									<Button className="w-full" type="submit" disabled={isLoading}>
										{isLoading ? "Signing in..." : hoveredRole === 'student' ? 'Sign In as Student' : hoveredRole === 'alumni' ? 'Sign In as Alumni' : hoveredRole === 'admin' ? 'Sign In as Admin' : 'Sign In →'}
									</Button>
									{error && (
										<p className="text-red-500 text-sm text-center">
											{error.message || "Login failed"}
										</p>
									)}
								</div>

								<div className="flex items-center gap-3">
									<div className="flex-1 h-px bg-border" />
									<div className="text-xs text-muted-foreground uppercase">Or continue with</div>
									<div className="flex-1 h-px bg-border" />
								</div>

								<div>
									<Button variant="outline" className="w-full flex items-center justify-center gap-2">
										<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 533.5 544.3" className="w-4 h-4">
											<path fill="#4285f4" d="M533.5 278.4c0-17.4-1.6-34.1-4.7-50.4H272v95.4h147.1c-6.3 34.1-25.1 62.9-53.4 82.2v68h86.1c50.5-46.6 81.7-115.1 81.7-195.2z" />
											<path fill="#34a853" d="M272 544.3c72.5 0 133.4-24.1 177.8-65.4l-86.1-68c-24 16.1-54.8 25.6-91.7 25.6-70.5 0-130.3-47.6-151.7-111.6H34.3v69.9C78.7 487.4 167.8 544.3 272 544.3z" />
											<path fill="#fbbc04" d="M120.3 326.9c-9.3-27.7-9.3-57.5 0-85.2V171.8H34.3c-38.8 76.4-38.8 166.5 0 242.9l86-68z" />
											<path fill="#ea4335" d="M272 109.7c39.4-.6 77.2 14.1 106 40.6l79.4-79.4C413.2 24.6 352.3 0 272 0 167.8 0 78.7 56.9 34.3 141.3l86 69.9C141.7 157.3 201.5 109.7 272 109.7z" />
										</svg>
										Continue with Google
									</Button>
								</div>

								<div className="text-center text-sm text-muted-foreground">
									Don't have an account? <Link to="/register" className="text-primary font-medium hover:underline">Register now</Link>
								</div>
							</form>
						</main>
					</div>
				</Card>
			</div>
		</div>
	)
}

