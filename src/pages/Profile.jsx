import React, { useState, useRef, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import useAuthUser from '../hooks/useAuthUser'
import { getUser, getPostbyIdorName, UpdateUserProfile, UpdateProfilePhoto, likeOrdislike, commentOnPost, postDelete } from '../config/api'

import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '../components/ui/tabs'
import SendRequestButton from '../components/SendRequestButton'

import BottomNav from '../components/BottomNav'
import Navbar from '../components/Navbar'
import PostCard from '../components/PostCard'

const LightBg = ({ children }) => (
  <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex justify-center py-6">
    <div className="w-full max-w-[420px] md:max-w-2xl px-4">{children}</div>
  </div>
)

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

const Profile = () => {
  const { isLoading: authLoading, authUser } = useAuthUser()
  const { id: paramId } = useParams()
  // support both Mongo-style `_id` and plain `id` returned by backend
  const userId = paramId || (authUser?._id ?? authUser?.id)
  const queryClient = useQueryClient()

  const [editing, setEditing] = useState(false)
  const [toast, setToast] = useState({ message: '', type: 'info' })

  const fileRef = useRef(null)

  // Only fetch when viewing another user's profile (paramId present).
  // When viewing own profile (no paramId) we'll use `authUser` directly to avoid
  // triggering a protected GET that may return 404 if the backend expects different id shapes.
  const { data: userData, isLoading, isError } = useQuery({
    queryKey: ['user', userId],
    enabled: !!paramId, // fetch only for /profile/:id
    queryFn: async () => {
      const res = await getUser(userId)
      return res
    },
    onSuccess(data) {
      console.log('getUser success', data)
    },
    onError(err) {
      console.error('getUser error', err)
    }
  })





  // safe merged user: handle different API shapes and avoid spreading undefined
  const mergedUser = useMemo(() => {
    // prefer explicit userData (when viewing other profiles), otherwise use authenticated user
    const baseUser = (userData && (userData.user || userData)) || authUser || {}
    const profileData = (userData && (userData.profile || userData)) || authUser || {}

    // Normalize common fields with fallbacks across different API shapes
    const name = baseUser.name || profileData.name || baseUser.fullName || profileData.fullName || ''
    const company = baseUser.company || profileData.company || baseUser.headline || profileData.headline || ''
    const bio = baseUser.bio || profileData.bio || baseUser.about || profileData.about || ''
    const profilePhoto = baseUser.profilePhoto || profileData.profilePhoto || baseUser.photo || profileData.photo || baseUser.avatar || profileData.avatar || ''
    const graduationYear = baseUser.graduationYear || profileData.graduationYear || baseUser.classYear || profileData.classYear || ''
    const location = baseUser.location || profileData.location || ''
    const website = baseUser.website || profileData.website || ''

    // Ensure skills is always an array
    const skills = Array.isArray(baseUser.skills)
      ? baseUser.skills
      : Array.isArray(profileData.skills)
      ? profileData.skills
      : Array.isArray(userData?.skills)
      ? userData.skills
      : []

    return {
      ...baseUser,
      ...profileData,
      name,
      company,
      bio,
      profilePhoto,
      graduationYear,
      location,
      website,
      skills,
    }
  }, [userData, authUser])

  React.useEffect(() => {
    console.log('authUser', authUser, 'userId', userId)
  }, [authUser, userId])

  const updateProfile = useMutation({
    mutationFn: async (payload) => {
      console.log('Saving profile with payload:', payload)
      const res = await UpdateUserProfile(payload)
      console.log('Save response:', res)
      console.log('Save response data:', res.data)
      return res
    },
    onSuccess: (data) => {
      console.log('Profile save successful!', data)
      console.log('Updated user data:', data?.user || data)

      // Check if skills were actually saved (backend returns profile and merged user)
      const updatedSkills = data?.profile?.skills || data?.user?.skills || data?.skills || []
      console.log('Skills in response:', updatedSkills)
      
      queryClient.invalidateQueries(['user', userId])
      setToast({ message: 'Profile updated', type: 'success' })
      setEditing(false)
      
      // Force a refetch to get updated data
      setTimeout(() => {
        queryClient.refetchQueries(['user', userId])
      }, 500)
    },
    onError: (err) => {
      console.error('Profile save error:', err)
      console.error('Error response:', err?.response?.data)
      setToast({ message: err?.response?.data?.message || 'Update failed', type: 'error' })
    },
  })

  const updatePhoto = useMutation({
    mutationFn: async (formData) => {
      const res = await UpdateProfilePhoto(formData)
      return res
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['user', userId])
      setToast({ message: 'Profile photo updated', type: 'success' })
    },
    onError: (err) => setToast({ message: err?.response?.data?.message || 'Photo upload failed', type: 'error' }),
  })

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const formData = new FormData()
    // send both keys to match backend expectations ('photo' or 'profilePhoto')
    try {
      formData.append('profilePhoto', file)
      console.debug('Uploading profile photo', { name: file.name, size: file.size })
      updatePhoto.mutate(formData)
    } catch (err) {
      console.error('handleFileChange error', err)
      setToast({ message: 'Failed to prepare upload', type: 'error' })
    }
  }

  const [form, setForm] = useState({})
  const [localSkills, setLocalSkills] = useState([]) // Temporary local storage for skills

  const user = mergedUser

  // Use local skills if backend skills are empty
  const displaySkills = localSkills.length > 0 ? localSkills : (user?.skills || [])

  // Fetch posts for the displayed user (try several identifier fallbacks: id, authUser.name)
  const { data: postsData, isLoading: postsLoading, isError: postsError } = useQuery({
    queryKey: ['posts', userId, authUser?.name],
    enabled: !!userId || !!authUser?.name,
    queryFn: async () => {
      const tried = []
      // If viewing another user's profile (paramId present) prefer id lookup first.
      // If viewing own profile (no paramId) prefer username to avoid stale/mismatched id tokens.
      const candidates = (paramId
        ? [userId, authUser?.name, authUser?._id || authUser?.id]
        : [authUser?.name, userId, authUser?._id || authUser?.id]
      )
        .filter(Boolean)
        .map(String)
        .filter((v, i, a) => a.indexOf(v) === i)

      for (const id of candidates) {
        tried.push(id)
        try {
          const res = await getPostbyIdorName(id)
          return res
        } catch (err) {
          // if 404 try next candidate, otherwise rethrow
          if (err?.response?.status === 404) continue
          throw err
        }
      }

      // none succeeded — return empty shape so UI shows "No posts yet"
      console.warn('getPostbyIdorName: no posts found for candidates', tried)
      return { posts: [] }
    }
  })

  // Mutations for post actions
  const likeMutation = useMutation({
    mutationFn: async ({ id, action }) => {
      return await likeOrdislike(id, { action })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    },
    onError: (err) => setToast({ message: err?.response?.data?.message || 'Action failed', type: 'error' })
  })

  const commentMutation = useMutation({
    mutationFn: async ({ id, text }) => {
      return await commentOnPost(id, { text })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] })
      setToast({ message: 'Comment posted', type: 'success' })
    },
    onError: (err) => setToast({ message: err?.response?.data?.message || 'Comment failed', type: 'error' })
  })

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      return await postDelete(id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] })
      setToast({ message: 'Post deleted', type: 'success' })
    },
    onError: (err) => setToast({ message: err?.response?.data?.message || 'Delete failed', type: 'error' })
  })

React.useEffect(() => {
  // Initialize the edit form from the resolved merged user (either fetched or authUser fallback)
  if (mergedUser) {
    setForm({
      name: mergedUser?.name || '',
      headline: mergedUser?.company || mergedUser?.headline || '',
      batch: mergedUser?.graduationYear || mergedUser?.classYear || '',
      location: mergedUser?.location || '',
      website: mergedUser?.website || '',
      about: mergedUser?.bio || mergedUser?.about || '',
      skills: mergedUser?.skills || [],
    })
  }
}, [mergedUser])

React.useEffect(() => {
  if (userData != null) {
    console.log('userData', userData, 'mergedUser', mergedUser)
    console.log('Skills data:', {
      'userData.skills': userData?.skills,
      'userData.user.skills': userData?.user?.skills,
      'userData.profile.skills': userData?.profile?.skills,
      'mergedUser.skills': mergedUser?.skills,
      'user.skills': user?.skills
    })
    
    // For demonstration: If skills array is empty, add sample skills
    if (userData?.user?.skills?.length === 0) {
      console.log('Skills array is empty - you can add skills through the edit form!')
    }
  }
}, [userData, mergedUser, user])

  const handleSave = () => {
    // If the user has typed a skill but not pressed Enter, read it from the input
    const typedSkill = (document.getElementById('skill-input') && document.getElementById('skill-input').value) ? String(document.getElementById('skill-input').value).trim() : ''

    // prefer form.skills if present, otherwise localSkills, and include any typed-but-unsaved skill
    let skillsCandidate = (form.skills && form.skills.length > 0) ? form.skills : (localSkills && localSkills.length > 0 ? localSkills : undefined)
    if (typedSkill) {
      skillsCandidate = Array.isArray(skillsCandidate) ? [...skillsCandidate, typedSkill] : [typedSkill]
    }
    const skillsToSend = typeof skillsCandidate !== 'undefined' && Array.isArray(skillsCandidate) ? skillsCandidate : undefined

    const payload = {
      name: form.name,
      company: form.headline,
      graduationYear: form.batch,
      location: form.location,
      website: form.website,
      bio: form.about,
    }
    if (typeof skillsToSend !== 'undefined') payload.skills = skillsToSend

    console.log('Handle save called with form data:', form)
    console.log('Local skills:', localSkills)
    console.log('Typed skill (input):', typedSkill)
    console.log('Skills being sent in payload:', payload.skills)
    // clear the input immediately so user sees it's processed
    try { if (typedSkill) document.getElementById('skill-input').value = '' } catch (e) {}
    updateProfile.mutate(payload)
  }

  const handleShare = async () => {
    const profileUrl = window.location.origin + '/profile'
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${user?.name}'s Profile`,
          text: `Check out ${user?.name}'s profile - ${user?.company || 'Alumni'}`,
          url: profileUrl
        })
      } catch (err) {
        console.log('Error sharing:', err)
        copyToClipboard()
      }
    } else {
      copyToClipboard()
    }
  }

  const copyToClipboard = () => {
    const profileUrl = window.location.origin + '/profile'
    navigator.clipboard.writeText(profileUrl).then(() => {
      setToast({ message: 'Profile link copied to clipboard!', type: 'success' })
    }).catch(err => {
      console.error('Failed to copy:', err)
      prompt('Copy this link:', profileUrl)
    })
  }

  const addSkill = (skill) => {
    if (!skill) return
    if (form.skills?.includes(skill)) return
    
    const updatedSkills = [...(form.skills || []), skill]
    setForm((s) => ({ ...s, skills: updatedSkills }))
    setLocalSkills(updatedSkills) // Update local storage
    console.log('Added skill:', skill, 'Updated skills:', updatedSkills)
  }

  const removeSkill = (skill) => {
    const updatedSkills = (form.skills || []).filter((x) => x !== skill)
    setForm((s) => ({ ...s, skills: updatedSkills }))
    setLocalSkills(updatedSkills) // Update local storage
    console.log('Removed skill:', skill, 'Updated skills:', updatedSkills)
  }

  if (authLoading || isLoading) {
    return (
      <LightBg>
        <div className="space-y-4">
          <Skeleton className="h-48 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
      </LightBg>
    )
  }

  if (isError) {
    return (
      <LightBg>
        <div className="text-center text-red-600">Failed to load profile.</div>
      </LightBg>
    )
  }

 

  // removed late-useEffect to keep hooks order stable

  return (
    <LightBg>
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '' })} />

      {/* Shared Navbar */}
      <Navbar />

      {/* Profile Card */}
      <Card className="rounded-3xl overflow-hidden shadow-2xl border-2 border-white/50 bg-white/80 backdrop-blur-sm">
        <div className="relative">
          <div className="h-20 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 relative overflow-hidden">
            <div className="absolute inset-0 bg-white/20 backdrop-blur-sm"></div>
            <button onClick={() => fileRef.current?.click()} title="Edit photo" className="absolute right-4 top-3 bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 border-2 border-white/50">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536M9 11l3 3L21 5l-3-3L9 11z" /></svg>
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </div>

          <div className="px-6 pb-6 pt-4">
            <div className="flex items-center gap-4">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 overflow-hidden shadow-2xl border-4 border-white hover:shadow-3xl transition-all duration-300">
                {user?.profilePhoto ? (
                  <img src={user?.profilePhoto} alt={user?.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl text-white font-bold">{user?.name?.[0]}</div>
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">{user?.name}</h2>
                    <div className="text-base font-semibold text-blue-600 mt-1 bg-blue-50 px-3 py-1 rounded-full inline-block">{user?.company}</div>
                    <div className="text-sm text-purple-600 mt-2 bg-purple-50 px-3 py-1 rounded-full inline-block font-medium">
                      🎓 Batch {user?.graduationYear} • 📍 {user?.location}
                    </div>
                    {user?.website && (
                      <a className="text-sm text-blue-600 mt-2 truncate bg-green-50 px-3 py-1 rounded-full inline-block font-medium hover:bg-green-100 transition-colors" href={user?.website} target="_blank" rel="noreferrer">🌐 {user?.website}</a>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setEditing((s) => !s)} className="border-2 border-blue-500 text-blue-600 hover:bg-blue-600 hover:text-white font-semibold rounded-full transition-all duration-200">{editing ? 'Cancel' : 'Edit Profile'}</Button>
                    <Button variant="ghost" size="sm" onClick={handleShare} className="bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 rounded-full font-semibold shadow-md hover:shadow-lg transition-all duration-200">Share</Button>
                    {/* show connect button when viewing other users (SendRequestButton hides itself on own profile) */}
                    <SendRequestButton targetUserId={user?._id || user?.id} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <CardContent className="p-6">
          {/* About Section */}
          <div className="mb-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 border-2 border-white/50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">About</h3>
              <button className="text-sm text-blue-600 font-semibold bg-white px-3 py-1 rounded-full border-2 border-blue-200 hover:bg-blue-50 transition-colors" onClick={() => setEditing(true)}>Edit</button>
            </div>
            {editing ? (
              <div className="mt-4 space-y-3">
                <input value={form.name || ''} onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))} className="w-full rounded-xl p-3 border-2 border-gray-200 focus:border-blue-400 focus:outline-none bg-white/80 backdrop-blur-sm font-medium" placeholder="Name" />
                <input value={form.headline || ''} onChange={(e) => setForm((s) => ({ ...s, headline: e.target.value }))} className="w-full rounded-xl p-3 border-2 border-gray-200 focus:border-blue-400 focus:outline-none bg-white/80 backdrop-blur-sm font-medium" placeholder="Headline" />
                <input value={form.batch || ''} onChange={(e) => setForm((s) => ({ ...s, batch: e.target.value }))} className="w-full rounded-xl p-3 border-2 border-gray-200 focus:border-blue-400 focus:outline-none bg-white/80 backdrop-blur-sm font-medium" placeholder="Class Year" />
                <input value={form.location || ''} onChange={(e) => setForm((s) => ({ ...s, location: e.target.value }))} className="w-full rounded-xl p-3 border-2 border-gray-200 focus:border-blue-400 focus:outline-none bg-white/80 backdrop-blur-sm font-medium" placeholder="Location" />
                <input value={form.website || ''} onChange={(e) => setForm((s) => ({ ...s, website: e.target.value }))} className="w-full rounded-xl p-3 border-2 border-gray-200 focus:border-blue-400 focus:outline-none bg-white/80 backdrop-blur-sm font-medium" placeholder="Website" />
                <textarea value={form.about || ''} onChange={(e) => setForm((s) => ({ ...s, about: e.target.value }))} className="w-full rounded-xl p-3 border-2 border-gray-200 focus:border-blue-400 focus:outline-none bg-white/80 backdrop-blur-sm font-medium resize-none" placeholder="About you" rows={4} />
                <div className="flex items-center gap-2">
                  <input id="skill-input" placeholder="Add skill and press Enter" className="flex-1 rounded-xl p-3 border-2 border-gray-200 focus:border-blue-400 focus:outline-none bg-white/80 backdrop-blur-sm font-medium" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(e.target.value); e.target.value = '' } }} />
                </div>
                <div className="flex gap-2 flex-wrap mt-3">
                  {(form.skills || []).map((s) => (
                    <div key={s} className="flex items-center gap-2 bg-gradient-to-r from-blue-100 to-purple-100 border-2 border-blue-200 rounded-full px-3 py-1.5 text-sm font-medium">
                      <span className="text-blue-700">{s}</span>
                      <button onClick={() => removeSkill(s)} className="text-red-500 hover:text-red-700 font-bold transition-colors">×</button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3 mt-4">
                  <Button onClick={handleSave} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-full shadow-lg hover:shadow-xl transition-all duration-200">Save</Button>
                  <Button variant="outline" size="sm" onClick={() => setEditing(false)} className="border-2 border-gray-300 hover:border-gray-400 rounded-full font-semibold">Cancel</Button>
                </div>
              </div>
            ) : (
              <div className="mt-4 text-base text-gray-700 leading-relaxed bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-white/50">
                {(user?.bio || user?.about) ? <p className="whitespace-pre-wrap font-medium">{user?.bio || user?.about}</p> : <p className="text-gray-400 italic">No about information provided.</p>}
              </div>
            )}
          </div>

          {/* Skills */}
          <div className="mb-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-white/50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">Skills</h3>
              <div className="bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 px-3 py-1 rounded-full text-sm font-bold border-2 border-green-200">
                🎯 {displaySkills?.length ?? 0} skills
              </div>
            </div>
            <div className="mt-4 flex gap-2 flex-wrap">
              {(displaySkills?.length > 0) ? (
                displaySkills.map((s) => <Badge key={s} className="px-4 py-2 bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 border-2 border-green-200 font-semibold rounded-full hover:from-green-200 hover:to-emerald-200 transition-colors">{s}</Badge>)
              ) : (
                <div className="text-base text-gray-400 italic bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-white/50">No skills listed.</div>
              )}
            </div>
          </div>

          {/* Elite Alumni Card */}
          {user?.isElite && (
            <div className="mb-6">
              <Card className="rounded-2xl p-6 bg-gradient-to-r from-yellow-100 via-amber-100 to-orange-100 border-2 border-yellow-300 shadow-xl">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-2xl shadow-lg animate-pulse">
                    🏆
                  </div>
                  <div>
                    <div className="text-lg font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">Elite Alumni</div>
                    <div className="text-sm text-gray-600 font-medium bg-white/60 backdrop-blur-sm px-3 py-1 rounded-full inline-block">Recognised for outstanding contributions</div>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* Tabs: Recent Posts / Saved Articles / Contributions - only use data provided inside user object */}
          <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-2xl p-6 border-2 border-white/50">
            <Tabs defaultValue="posts">
              <div className="flex items-center justify-between mb-4">
                <TabsList className="bg-white/60 backdrop-blur-sm border-2 border-white/50 rounded-full p-1">
                  <TabsTrigger value="posts" className="rounded-full px-4 py-2 text-sm font-semibold data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white transition-all duration-200">Recent Posts</TabsTrigger>
                  <TabsTrigger value="saved" className="rounded-full px-4 py-2 text-sm font-semibold data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white transition-all duration-200">Saved Articles</TabsTrigger>
                </TabsList>
              </div>

                  <div className="space-y-4">
                    {/* Contributions removed as requested */}
                    {/* Recent posts list (fetched from API) */}
                    {
                      (postsLoading) ? (
                        <div className="w-full py-8 text-center bg-white/60 backdrop-blur-sm rounded-xl border-2 border-white/50">Loading posts...</div>
                      ) : (postsError ? (
                        <div className="w-full py-8 text-center text-red-600">Failed to load posts.</div>
                      ) : (
                        <div className="space-y-4">
                          {(postsData?.posts && postsData.posts.length > 0) ? (
                            postsData.posts.map((p) => (
                              <PostCard
                                key={p._id || p.id}
                                post={p}
                                currentUserId={authUser?._id || authUser?.id}
                                onLike={(id, action) => likeMutation.mutate({ id, action })}
                                onComment={(id, text) => commentMutation.mutate({ id, text })}
                                onDelete={(id) => deleteMutation.mutate(id)}
                              />
                            ))
                          ) : (
                            <div className="w-full py-8 text-center bg-white/60 backdrop-blur-sm rounded-xl border-2 border-white/50">
                              <p className="text-base text-gray-500 font-medium">No posts yet.</p>
                            </div>
                          )}
                        </div>
                      ))
                    }
                  </div>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      <BottomNav active="profile" />
    </LightBg>
  )
}

export default Profile
