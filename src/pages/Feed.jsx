import React from 'react'
import Navbar from '../components/Navbar'
import CreatePost from '../components/CreatePost'
import PostCard from '../components/PostCard'
import BottomNav from '../components/BottomNav'
import FloatingButton from '../components/FloatingButton'
import { useNavigate } from 'react-router-dom'
import useAuthUser from '../hooks/useAuthUser'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getFeedJob, post as apiPost, likeOrdislike, commentOnPost, postDelete } from '../config/api'
import { useToast } from '../contexts/ToastContext'

const Feed = () => {
	const { isLoading: authLoading, authUser } = useAuthUser()
	const queryClient = useQueryClient()
	const navigate = useNavigate()
	const { showComingSoonToast } = useToast()

	const { data, isLoading } = useQuery({
		queryKey: ['feedPosts'],
		queryFn: async () => {
			// return raw API result; normalize below
			return await getFeedJob()
		},
	})

	const createMutation = useMutation({
		mutationFn: async ({ text, image }) => {
			const formData = new FormData()
			formData.append('title', text.trim().split('\n')[0] || 'New Post')
			if (text.trim()) {
				formData.append('content', text)
			}
			if (image) {
				formData.append('image', image)
			}
			return await apiPost(formData)
		},
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['feedPosts'] }),
	})

	const likeMutation = useMutation({ 
		mutationFn: ({ id, action }) => likeOrdislike(id, { action }), 
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['feedPosts'] }) 
	})
	const commentMutation = useMutation({ mutationFn: ({ id, text }) => commentOnPost(id, { text }), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['feedPosts'] }) })
	const deleteMutation = useMutation({ mutationFn: (id) => postDelete(id), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['feedPosts'] }) })

	if (authLoading || isLoading) return <div className="p-6">Loading...</div>

	// normalize response so `posts` is always an array
	const posts = Array.isArray(data?.results)
		? data.results
		: Array.isArray(data)
		? data
		: Array.isArray(data?.posts)
		? data.posts
		: Array.isArray(data?.data)
		? data.data
		: []

	// Only render items that are actual post documents here.
	// `getFeed` may return both posts and jobs; jobs will 404 when
	// sent to the posts reaction endpoint. Filter by explicit post marker
	// or by presence of `author` (posts use `author`, jobs use `postedBy`).
	const postsOnly = posts.filter((p) => p && (p._type === 'post' || p.author));

	return (
		<div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
			<Navbar />

			{/* Main Content Area */}
			<div className="flex">
				{/* Left Sidebar - PC Only */}
				<div className="hidden lg:block w-64 flex-shrink-0">
					{/* This space is reserved for the sidebar from BottomNav component */}
				</div>

				{/* Main Feed Content */}
				<main className="flex-1 max-w-2xl xl:max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-36 lg:ml-0">
					<div className="mb-6">
						<h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Alumni Feed</h1>
						<p className="text-gray-600 dark:text-gray-300">Stay connected with your alumni network</p>
					</div>
					
					<CreatePost onCreate={(text, image) => createMutation.mutate({ text, image })} creating={createMutation.isLoading} />

					<div className="mt-6">
						{/* Mobile: Single column, PC: 2 columns */}
						<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
							{postsOnly.map((p) => (
								<PostCard
									key={p._id}
									post={p}
									currentUserId={authUser?._id || authUser?.id}
									onLike={(id, action) => likeMutation.mutate({ id, action })}
									onDelete={(id) => deleteMutation.mutate(id)}
									onComment={(id, text) => commentMutation.mutate({ id, text })}
									liking={likeMutation.isLoading}
									deleting={deleteMutation.isLoading}
									commenting={commentMutation.isLoading}
								/>
							))}
						</div>
					</div>
				</main>

				{/* Right Sidebar - PC Only (Optional for future features) */}
				<div className="hidden xl:block w-80 flex-shrink-0 px-6 pt-6">
					<div className="sticky top-24">
						{/* Quick Links */}
						<div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-100 dark:border-gray-700 mb-4">
							<h3 className="font-semibold text-gray-900 dark:text-white mb-3">Quick Links</h3>
							<div className="space-y-2 text-sm">
								<a href="#" className="block text-blue-600 hover:text-blue-700">Alumni Directory</a>
								<a href="#" className="block text-blue-600 hover:text-blue-700">Upcoming Events</a>
								<a href="#" className="block text-blue-600 hover:text-blue-700">Career Resources</a>
							</div>
						</div>

						{/* Navigation Options */}
						<div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 border border-gray-100 dark:border-gray-700">
							<h3 className="font-semibold text-gray-900 dark:text-white mb-3">Navigation</h3>
							<div className="space-y-2">
								<button 
									onClick={() => navigate('/notifications')}
									className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 hover:text-blue-600 rounded-lg transition-all duration-200 flex items-center gap-2"
								>
									<svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
									</svg>
									Notifications
								</button>
								<button 
									onClick={() => navigate('/profile')}
									className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 hover:text-blue-600 rounded-lg transition-all duration-200 flex items-center gap-2"
								>
									<svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
									</svg>
									Profile
								</button>
								<button 
									onClick={() => navigate('/jobs/mine')}
									className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 hover:text-blue-600 rounded-lg transition-all duration-200 flex items-center gap-2"
								>
									<svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A8.997 8.997 0 0112 21a8.997 8.997 0 01-9-8.745M12 3v9m0-9l3 3m-3-3L9 6" />
									</svg>
									My Posted Jobs
								</button>
								<button 
									onClick={() => navigate('/create-job')}
									className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-green-50 hover:to-emerald-50 hover:text-green-600 rounded-lg transition-all duration-200 flex items-center gap-2"
								>
									<svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
										<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
									</svg>
									Post New Role
								</button>
							</div>
						</div>
					</div>
				</div>
			</div>

			<FloatingButton onClick={() => navigate('/create-job')} />
			<BottomNav active="home" />
		</div>
	)
}

export default Feed
