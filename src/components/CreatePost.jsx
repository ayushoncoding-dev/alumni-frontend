import React, { useState, useRef } from 'react'
import useAuthUser from '../hooks/useAuthUser'

const CreatePost = ({ onCreate, creating = false }) => {
  const [text, setText] = useState('')
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const fileInputRef = useRef(null)

  const handleImageSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleCreatePost = () => {
    if (text.trim() || selectedImage) {
      onCreate?.(text, selectedImage)
      setText('')
      setSelectedImage(null)
      setImagePreview(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const { authUser } = useAuthUser()
  const avatarUrl = authUser?.profilePhoto || authUser?.photo || authUser?.avatar

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4 lg:p-5 border border-gray-100 dark:border-gray-700 hover:shadow-xl transition-shadow duration-300">
      <div className="flex gap-3 lg:gap-4">
        <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full overflow-hidden shadow-md">
          {avatarUrl ? (
            <img src={avatarUrl} alt={authUser?.name || 'You'} className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none' }} />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm lg:text-lg">{(authUser?.name || 'You')?.[0] || 'U'}</div>
          )}
        </div>
        <div className="flex-1">
          <textarea
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Share your thoughts, achievements, or updates with the alumni network..."
            className="w-full resize-none rounded-xl border border-gray-200 dark:border-gray-600 p-2 lg:p-3 text-sm lg:text-base bg-gradient-to-br from-gray-50 dark:from-gray-700 to-white dark:to-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 placeholder-gray-400 dark:placeholder-gray-500"
          />
          
          {imagePreview && (
            <div className="mt-2 lg:mt-3 relative group">
              <img 
                src={imagePreview} 
                alt="Preview" 
                className="w-full h-32 lg:h-40 object-cover rounded-xl shadow-md group-hover:shadow-lg transition-shadow duration-200"
              />
              <button
                onClick={() => {
                  setSelectedImage(null)
                  setImagePreview(null)
                  if (fileInputRef.current) {
                    fileInputRef.current.value = ''
                  }
                }}
                className="absolute top-3 right-3 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 transition-colors duration-200 shadow-lg group-hover:scale-110 transform"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-2 lg:mt-3 border-t border-gray-100 dark:border-gray-700 pt-2 lg:pt-3 flex items-center justify-between">
        <div className="flex items-center gap-3 text-sm">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
            id="image-upload"
          />
          <label 
            htmlFor="image-upload"
            className="flex items-center gap-2 px-3 py-1.5 lg:px-4 lg:py-2 rounded-lg bg-gradient-to-r from-green-50 to-emerald-50 text-green-600 hover:from-green-100 hover:to-emerald-100 transition-all duration-200 cursor-pointer border border-green-200 hover:border-green-300 text-xs lg:text-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 lg:w-5 lg:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V7" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 3l-4 4-4-4" />
            </svg>
            <span className="font-medium">Add Photo</span>
          </label>
        </div>

        <div>
          <button
            onClick={handleCreatePost}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-1.5 lg:px-6 lg:py-2 rounded-full text-sm lg:text-base font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
            disabled={creating || (!text.trim() && !selectedImage)}
          >
            {creating ? 'Posting...' : 'Post Update'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default CreatePost
