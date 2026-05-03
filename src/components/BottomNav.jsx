import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { logout } from '../config/api'

const Tab = ({ icon, label, active, onClick, isSidebar = false }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 transition-all duration-200 ${
      isSidebar 
        ? `w-full px-4 py-3 rounded-lg text-left font-medium ${
            active 
              ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg' 
              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
          }`
        : `flex-col items-center justify-center text-xs ${
            active ? 'text-blue-600' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
          }`
    }`}
  >
    <div className={`${isSidebar ? 'w-6 h-6' : 'mb-1'}`}>{icon}</div>
    <div className={`${isSidebar ? 'text-sm' : ''}`}>{label}</div>
  </button>
)

const BottomNav = ({ active = 'home' }) => {
  const navigate = useNavigate()
  const [selected, setSelected] = useState(active)

  const handleLogout = async () => {
    const ok = window.confirm('Are you sure you want to logout?')
    if (!ok) return
    try {
      await logout()
    } catch (error) {
      console.error('Logout error:', error)
    }
    // Clear any local storage or state and navigate regardless
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  useEffect(() => {
    setSelected(active)
  }, [active])

  const handleTabClick = (tab) => {
    setSelected(tab)
    switch (tab) {
      case 'home':
        navigate('/feed')
        break
      case 'discover':
        navigate('/discover')
        break
      case 'jobs':
        navigate('/jobs')
        break
      case 'profile':
        navigate('/profile')
        break
      default:
        break
    }
  }

  return (
    <>
      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-4 left-0 right-0 flex items-center justify-center z-40 lg:hidden">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md px-6 py-2 flex gap-6 border border-gray-100 dark:border-gray-700">
          <Tab
            label="Home"
            active={selected === 'home'}
            onClick={() => handleTabClick('home')}
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9l9-7 9 7v11a2 2 0 01-2 2h-4a2 2 0 01-2-2V12H9v8a2 2 0 01-2 2H3a2 2 0 01-2-2z" /></svg>}
          />
          <Tab 
            label="Discover" 
            active={selected === 'discover'} 
            onClick={() => handleTabClick('discover')}
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3" /></svg>} 
          />
          <Tab 
            label="Jobs" 
            active={selected === 'jobs'} 
            onClick={() => handleTabClick('jobs')}
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-6a2 2 0 012-2h2a2 2 0 012 2v6" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 7h14v4H5z" /></svg>} 
          />
          <Tab 
            label="Profile" 
            active={selected === 'profile'} 
            onClick={() => handleTabClick('profile')}
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A9 9 0 1118.88 6.196 9 9 0 015.12 17.804z" /></svg>} 
          />
          <Tab 
            label="Messages" 
            active={selected === 'messages'} 
            onClick={() => { setSelected('messages'); navigate('/messages') }}
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.93L3 20l1.11-3.33A7.962 7.962 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>} 
          />
          <Tab 
            label="Logout" 
            active={false}
            onClick={handleLogout}
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4 4m4-4H3m2 4h13a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h13zm-6-7a1 1 0 11-2 0 1 1 0 012 0z" /></svg>} 
          />
        </div>
      </nav>

      {/* PC Sidebar Navigation */}
      <nav className="fixed left-0 top-0 h-full w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shadow-lg z-30 hidden lg:block">
        <div className="p-4 pt-6">
          <div className="mb-6">
            <button onClick={() => handleTabClick('home')} className="w-full mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-bold text-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 hover:scale-105 transform">
              Alumni Connect
            </button>
            
            <div className="space-y-2">
              <Tab
                label="Home"
                active={selected === 'home'}
                onClick={() => handleTabClick('home')}
                isSidebar={true}
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9l9-7 9 7v11a2 2 0 01-2 2h-4a2 2 0 01-2-2V12H9v8a2 2 0 01-2 2H3a2 2 0 01-2-2z" /></svg>}
              />
              <Tab 
                label="Discover" 
                active={selected === 'discover'} 
                onClick={() => handleTabClick('discover')}
                isSidebar={true}
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3" /></svg>} 
              />
              <Tab 
                label="Jobs" 
                active={selected === 'jobs'} 
                onClick={() => handleTabClick('jobs')}
                isSidebar={true}
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-6a2 2 0 012-2h2a2 2 0 012 2v6" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 7h14v4H5z" /></svg>} 
              />
              <Tab 
                label="Profile" 
                active={selected === 'profile'} 
                onClick={() => handleTabClick('profile')}
                isSidebar={true}
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A9 9 0 1118.88 6.196 9 9 0 015.12 17.804z" /></svg>} 
              />
              <Tab 
                label="Logout" 
                active={false}
                onClick={handleLogout}
                isSidebar={true}
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4 4m4-4H3m2 4h13a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h13zm-6-7a1 1 0 11-2 0 1 1 0 012 0z" /></svg>} 
              />
            </div>
          </div>
        </div>
      </nav>
    </>
  )
}

export default BottomNav
