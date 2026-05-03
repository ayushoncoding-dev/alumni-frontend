import React, { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import BottomNav from '../components/BottomNav'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Card, CardContent } from '../components/ui/card'
import { Search, Bell, User, Briefcase, MapPin, Star } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { getFeedJob, getAllUsers } from '../config/api'
import { useNavigate } from 'react-router-dom'

// Filter categories
const filterCategories = [
  "All Users",
  "All Alumni",
  "Engineering",
  "Product Design",
  "Data Analysis",
  "Marketing",
  "Finance"
]

// Reusable Alumni Card Component
const AlumniCard = ({ name, role, company, tags, avatar, avatarUrl, featured = false, description, posts, _id }) => {
  const navigate = useNavigate()
  if (featured) {
    return (
      <Card className="bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 text-white border-0 shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 ring-2 ring-white/20">
        <CardContent className="p-6 text-center">
          <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4 border-2 border-white/30 shadow-lg overflow-hidden">
            {avatarUrl ? <img src={avatarUrl} alt={name} className="w-full h-full object-cover" onError={(e)=>{e.target.style.display='none'}} /> : avatar}
          </div>
          <div className="inline-block bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-4 py-1.5 rounded-full text-xs font-bold mb-3 shadow-lg animate-pulse">
            ✨ FEATURED MENTOR
          </div>
          <h3 className="text-2xl font-bold mb-2 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">{name}</h3>
          <p className="text-white/95 text-sm mb-1 font-semibold bg-white/10 px-2 py-1 rounded-lg inline-block">{role}</p>
          <p className="text-white/85 text-sm mb-3 bg-white/5 px-2 py-1 rounded-lg inline-block">{company}</p>
          <p className="text-white/90 text-sm mb-4 leading-relaxed bg-white/5 p-3 rounded-lg border border-white/10">{description}</p>
          <div className="flex flex-wrap gap-2 justify-center mb-4">
            {tags.map((tag, index) => (
              <span key={index} className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-medium border border-white/20 hover:bg-white/30 transition-colors">
                {tag}
              </span>
            ))}
          </div>
          <Button className="bg-white text-blue-600 hover:bg-gray-100 rounded-full font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105">
            Connect with David
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:scale-105 border-2 border-gray-200 hover:border-blue-400 hover:shadow-blue-200/50 bg-white">
      <CardContent className="p-4 text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-lg font-bold mx-auto mb-3 text-white shadow-lg border-2 border-white overflow-hidden">
          {avatarUrl ? <img src={avatarUrl} alt={name} className="w-full h-full object-cover" onError={(e)=>{e.target.style.display='none'}} /> : avatar}
        </div>
        <h3 className="font-bold text-lg mb-1 bg-gradient-to-r from-gray-800 to-blue-600 bg-clip-text text-transparent">{name}</h3>
        <p className="text-sm font-semibold text-blue-600 mb-1 bg-blue-50 px-2 py-1 rounded-lg inline-block">{role}</p>
        <p className="text-sm text-purple-600 mb-3 bg-purple-50 px-2 py-1 rounded-lg inline-block font-medium">{company}</p>
        <div className="flex flex-wrap gap-1 justify-center mb-3">
          {tags.map((tag, index) => (
            <span key={index} className="bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 px-2 py-1 rounded-full text-xs font-medium border border-gray-300 hover:border-blue-300 hover:bg-blue-50 transition-colors">
              {tag}
            </span>
          ))}
        </div>
        <div className="text-xs text-gray-500 mb-2 bg-gray-50 px-2 py-1 rounded-lg inline-block font-medium">
          <span className="text-blue-600 font-bold">{posts?.length || 0}</span> posts
        </div>
          <Button
            variant="outline"
            size="sm"
            className="rounded-full border-2 border-blue-500 text-blue-600 hover:bg-blue-600 hover:text-white transition-all duration-200 font-semibold"
            onClick={() => navigate(`/profile/${_id}`)}
          >
            View Profile
          </Button>
      </CardContent>
    </Card>
  )
}

const Discover = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('All Users')
  const [showMore, setShowMore] = useState(false)

  // Fetch all alumni data
  const { data: alumniData, isLoading, error } = useQuery({
    queryKey: ['alumni'],
    queryFn: async () => {
      try {
        // Get posts to find alumni
        const feedResponse = await getFeedJob()
        const posts = feedResponse.results || []
        
        // Get unique user IDs from posts (only posts, not jobs)
        const postResults = posts.filter(item => item._type === 'post')
        
        // Group posts by author
        const postsByAuthor = {}
        postResults.forEach(post => {
          if (post.author?._id) {
            if (!postsByAuthor[post.author._id]) {
              postsByAuthor[post.author._id] = {
                posts: [],
                author: post.author
              }
            }
            postsByAuthor[post.author._id].posts.push(post)
          }
        })
        
        // Convert to alumni array
        const alumni = Object.values(postsByAuthor).map(({ posts, author }) => {
          // Extract skills from post content/links
          const allTags = posts.flatMap(post => post.links || [])
          const uniqueTags = [...new Set(allTags)].slice(0, 3)
          
          return {
            id: author._id,
            name: author.name || 'Unknown',
            role: author.role || 'Alumni',
            company: author.company || 'Company',
            tags: uniqueTags.length > 0 ? uniqueTags : ['Alumni'],
            avatar: author.name ? author.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'AL',
            // prefer explicit author.profilePhoto; fall back to first post's profilePhoto (attached server-side), then legacy profilePhotoUrl
            avatarUrl: author.profilePhoto || (posts && posts[0] && posts[0].profilePhoto) || author.profilePhotoUrl || null,
            posts: posts,
            _id: author._id
          }
        })
        
        return alumni
      } catch (err) {
        console.error('Error fetching alumni data:', err)
        return []
      }
    }
  })

  const filteredAlumni = (alumniData || []).filter(alumni => {
    const matchesSearch = searchQuery.trim() === '' || 
      alumni.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alumni.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alumni.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alumni.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    
    const matchesFilter = activeFilter === 'All Alumni' || 
      activeFilter === 'All Users' || 
      alumni.tags.some(tag => tag.toLowerCase().includes(activeFilter.toLowerCase()))
    
    return matchesSearch && matchesFilter
  })

  const displayedAlumni = showMore ? filteredAlumni : filteredAlumni.slice(0, 3)

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="max-w-2xl mx-auto px-4 pt-4 pb-24">
          <div className="text-center mt-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 mt-4">Loading alumni...</p>
          </div>
        </main>
        <BottomNav active="discover" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="max-w-2xl mx-auto px-4 pt-4 pb-24">
          <div className="text-center mt-20">
            <p className="text-red-600">Error loading alumni data</p>
            <Button onClick={() => window.location.reload()} className="mt-4">
              Retry
            </Button>
          </div>
        </main>
        <BottomNav active="discover" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      {/* Header */}
      <Navbar />

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 pt-4 pb-24">
        {/* Hero Section */}
        <div className="text-center mt-6 mb-6">
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">Discover the Community</h1>
          <p className="text-gray-600 text-lg bg-white/50 backdrop-blur-sm px-4 py-2 rounded-full inline-block border border-gray-200">Connect with users and alumni worldwide</p>
        </div>

        {/* Search Bar */}
        <div className="flex gap-2 bg-white/80 backdrop-blur-sm rounded-full p-2 mb-6 border-2 border-gray-200 hover:border-blue-400 transition-colors shadow-lg">
          <div className="flex-1 flex items-center gap-2 px-3">
            <Search className="w-4 h-4 text-blue-500" />
            <Input
              placeholder="Search by name, 'Software Engineer', etc."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-0 bg-transparent focus:ring-0 focus-visible:ring-0 placeholder:text-gray-400 font-medium"
            />
          </div>
          <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-full px-6 shadow-lg hover:shadow-xl transition-all duration-200 font-semibold">
            Search
          </Button>
        </div>

        {/* Filter Chips */}
        <div className="flex overflow-x-auto gap-2 mb-6 pb-2">
          {filterCategories.map((category) => (
            <Button
              key={category}
              variant={activeFilter === category ? "default" : "outline"}
              size="sm"
              className={`rounded-full whitespace-nowrap font-semibold transition-all duration-200 ${
                activeFilter === category 
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-lg border-2 border-transparent" 
                  : "border-2 border-gray-300 text-gray-700 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600"
              }`}
              onClick={() => setActiveFilter(category)}
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Alumni List */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold mb-4 bg-gradient-to-r from-gray-800 to-blue-600 bg-clip-text text-transparent flex items-center gap-2">
            Alumni Network 
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-3 py-1 rounded-full text-lg font-bold shadow-lg">
              {filteredAlumni.length}
            </span>
          </h2>
          <div className="grid gap-4">
            {displayedAlumni.map((alumni) => (
              <AlumniCard key={alumni.id} {...alumni} />
            ))}
          </div>

          {/* Show More Button */}
          {filteredAlumni.length > 3 && (
            <div className="text-center mt-6">
              <Button
                variant="outline"
                className="rounded-full bg-white border-2 border-gray-300 hover:border-blue-500 hover:bg-blue-50 hover:text-blue-600 font-semibold shadow-md hover:shadow-lg transition-all duration-200"
                onClick={() => setShowMore(!showMore)}
              >
                {showMore ? 'Show Less' : `Show More (${filteredAlumni.length - 3} more)`}
              </Button>
            </div>
          )}

          {filteredAlumni.length === 0 && !isLoading && (
            <div className="text-center py-8 bg-white/50 backdrop-blur-sm rounded-2xl border-2 border-gray-200">
              <p className="text-gray-500 text-lg font-medium bg-gray-100 px-4 py-2 rounded-full inline-block">No alumni found matching your criteria.</p>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Navigation */}
      <BottomNav active="discover" />
    </div>
  )
}

export default Discover