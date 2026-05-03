import React from 'react'
import SendRequestButton from './SendRequestButton'
import useAuthUser from '../hooks/useAuthUser'

const PostCard = ({ post, onLike, onDelete, onComment, liking, deleting, commenting, currentUserId }) => {
  const [showComments, setShowComments] = React.useState(false)
  const [commentText, setCommentText] = React.useState('')
  
  const isLiked = post.likes?.some(likeId => String(likeId) === String(currentUserId))
  const likesCount = post.likes?.length || 0
  
  // Resolve author information from multiple possible shapes
  const author = post.author || post.user || {
    _id: post.userId || post.authorId || post.userId,
    name: post.name,
    profilePhoto: post.profilePhoto || post.profilePhotoUrl,
    company: post.company,
    graduationYear: post.graduationYear,
    role: post.role,
  }
  const authorId = author?._id || author?.id || post.userId || post.authorId
  const { authUser } = useAuthUser()
  const currentUser = currentUserId || authUser?._id || authUser?.id
  // DEBUG: log author/current ID to troubleshoot connect-button visibility
  try {
    // eslint-disable-next-line no-console
    console.log('PostCard debug:', { postId: post?._id || post?.id, authorId, currentUser, showConnect: Boolean(authorId && String(authorId) !== String(currentUser)) })
  } catch (e) {}
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title || 'Check out this post',
          text: post.content || '',
          url: window.location.origin + '/post/' + post._id
        })
      } catch (err) {
        console.log('Error sharing:', err)
        // Fallback to clipboard
        copyToClipboard()
      }
    } else {
      // Fallback for browsers that don't support Web Share API
      copyToClipboard()
    }
  }

  const copyToClipboard = () => {
    const shareUrl = window.location.origin + '/post/' + post._id
    navigator.clipboard.writeText(shareUrl).then(() => {
      alert('Link copied to clipboard!')
    }).catch(err => {
      console.error('Failed to copy:', err)
      prompt('Copy this link:', shareUrl)
    })
  }

  return (
    <article className="bg-white dark:bg-gray-800 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 p-4 lg:p-6 border border-gray-100 dark:border-gray-700 hover:border-gray-200 dark:hover:border-gray-600 group min-h-[320px] lg:min-h-[380px] flex flex-col">
      <header className="flex items-start gap-3 lg:gap-4 flex-shrink-0">
        {(() => {
          const avatarUrl = author?.profilePhoto || author?.profilePhotoUrl || post.profilePhoto || post.profilePhotoUrl
          if (avatarUrl) {
            return (
              <div className="w-10 h-10 lg:w-14 lg:h-14 rounded-full overflow-hidden shadow-md flex-shrink-0">
                <img src={avatarUrl} alt={author?.name || 'Author'} className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none' }} />
              </div>
            )
          }
          return (<div className="w-10 h-10 lg:w-14 lg:h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm lg:text-lg shadow-md group-hover:scale-105 transition-transform duration-200 flex-shrink-0">{(author?.name || post.name)?.[0] || 'A'}</div>)
        })()}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 lg:gap-3">
            <div className="font-bold text-base lg:text-lg text-gray-900 dark:text-white hover:text-blue-600 transition-colors duration-200 cursor-pointer truncate flex-1">{author?.name || post.name || 'Anonymous'}</div>
          </div>
          <div className="text-xs lg:text-sm text-gray-600 dark:text-gray-300 font-medium bg-gradient-to-r from-gray-50 dark:from-gray-700 to-transparent px-2 py-1 rounded-lg inline-block mt-1">
            <span className="text-blue-600 font-semibold">{author?.role || post.role}</span>
            <span className="text-purple-600"> • {author?.company || post.company || 'No Company'}</span>
            <span className="text-green-600"> • Batch of {author?.graduationYear || post.graduationYear || 'N/A'}</span>
            {/* quick connect button under author info (hide for current user) */}
            {authorId && String(authorId) !== String(currentUser) && (
              <div className="mt-2">
                <SendRequestButton targetUserId={authorId} />
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="mt-2 lg:mt-3 text-gray-800 dark:text-gray-200 leading-relaxed text-sm lg:text-sm font-medium bg-gradient-to-br from-blue-50 dark:from-gray-700 via-white dark:via-gray-800 to-purple-50 dark:to-gray-700 p-2 lg:p-3 rounded-lg border border-gray-100 dark:border-gray-600 flex-shrink-0">
        <div className="line-clamp-2 lg:line-clamp-2">{post.content}</div>
      </div>

      {post.image && (
        <div className="mt-2 lg:mt-3 relative group flex-shrink-0">
          <img 
            src={post.image} 
            alt="Post image" 
            className="w-full rounded-lg object-cover h-32 lg:h-36 shadow-md group-hover:shadow-lg transition-all duration-300"
            onError={(e) => {
              e.target.style.display = 'none'
            }}
          />
        </div>
      )}

      <div className="mt-2 lg:mt-3 flex flex-wrap items-center justify-between gap-2 text-xs lg:text-sm flex-shrink-0">
        <div className="flex items-center gap-2 lg:gap-3 flex-wrap">
          <div className="flex items-center gap-1">
            <button 
              onClick={() => onLike?.(post._id, 'like')} 
              className={`flex items-center gap-1 px-2 lg:px-3 py-1 lg:py-1.5 rounded-full transition-all duration-200 font-medium disabled:opacity-60 text-xs ${
                isLiked ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-md hover:shadow-lg' : 'bg-gray-100 text-gray-700 hover:bg-red-50 hover:text-red-500 border border-gray-200'
              }`} 
              disabled={liking}
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="w-3 h-3 lg:w-4 lg:h-4" 
                fill={isLiked ? 'currentColor' : 'none'} 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span className="font-medium">{likesCount}</span>
            </button>
          </div>

          <button onClick={() => setShowComments((s) => !s)} className="text-gray-600 dark:text-gray-300 hover:text-blue-600 font-medium bg-gray-100 dark:bg-gray-700 px-2 lg:px-3 py-1 lg:py-1.5 rounded-full hover:bg-blue-50 dark:hover:bg-blue-900 transition-all duration-200 border border-gray-200 dark:border-gray-600 hover:border-blue-200 text-xs">
            {post.comments?.length || 0}
          </button>
          <button onClick={handleShare} className="text-gray-600 dark:text-gray-300 hover:text-green-600 font-medium bg-gray-100 dark:bg-gray-700 px-2 lg:px-3 py-1 lg:py-1.5 rounded-full hover:bg-green-50 dark:hover:bg-green-900 transition-all duration-200 border border-gray-200 dark:border-gray-600 text-xs">Share</button>
        </div>

        <div>
          <button onClick={() => onDelete?.(post._id)} className="text-gray-500 dark:text-gray-400 hover:text-red-500 font-medium bg-gray-100 dark:bg-gray-700 px-2 lg:px-3 py-1 lg:py-1.5 rounded-full hover:bg-red-50 dark:hover:bg-red-900 transition-all duration-200 border border-gray-200 dark:border-gray-600 hover:border-red-200 disabled:opacity-60 text-xs" disabled={deleting}>Delete</button>
        </div>
      </div>

      {showComments && (
        <div className="mt-2 lg:mt-3 bg-gradient-to-br from-gray-50 dark:from-gray-700 to-blue-50 dark:to-gray-600 rounded-lg p-2 lg:p-3 border border-gray-200 dark:border-gray-600 flex-1 overflow-hidden flex flex-col">
          {post.comments && post.comments.length > 0 ? (
            <div className="space-y-1 lg:space-y-2 mb-2 lg:mb-3 overflow-y-auto flex-1">
              {post.comments.map((comment, index) => (
                <div key={comment._id || index} className="bg-white dark:bg-gray-700 p-1.5 lg:p-2 rounded-lg text-xs text-gray-700 dark:text-gray-200 flex items-start gap-1.5 lg:gap-2 shadow-sm border border-gray-100 dark:border-gray-600 flex-shrink-0">
                  {(() => {
                    const cAvatar = comment.author?.profilePhoto || comment.author?.profilePhotoUrl
                    if (cAvatar) return (<div className="w-6 h-6 lg:w-8 lg:h-8 rounded-full overflow-hidden flex-shrink-0"><img src={cAvatar} alt={comment.author?.name || 'User'} className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none' }} /></div>)
                    return (<div className="w-6 h-6 lg:w-8 lg:h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-xs lg:text-xs shadow-md flex-shrink-0">{comment.author?.name?.[0] || 'A'}</div>)
                  })()}
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-gray-900 dark:text-white text-xs mb-0.5 truncate">{comment.author?.name || 'Anonymous'}</div>
                    <div className="text-gray-700 dark:text-gray-200 leading-relaxed bg-gray-50 dark:bg-gray-600 p-1 lg:p-1.5 rounded text-xs">{comment.text}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-xs text-gray-600 dark:text-gray-300 mb-2 lg:mb-3 text-center font-medium bg-white dark:bg-gray-700 p-1.5 lg:p-2 rounded-lg border border-gray-200 dark:border-gray-600 flex-shrink-0">No comments yet. Be the first to comment!</div>
          )}

          <form className="flex gap-1.5 lg:gap-2 flex-shrink-0" onSubmit={(e) => { e.preventDefault(); if (!commentText) return; onComment?.(post._id, commentText); setCommentText('') }}>
            <input value={commentText} onChange={(e) => setCommentText(e.target.value)} className="flex-1 rounded-full border border-gray-300 dark:border-gray-600 p-1.5 lg:p-2 text-xs bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-transparent transition-all duration-200 placeholder-gray-400 dark:placeholder-gray-500" placeholder="Write a comment..." />
            <button type="submit" className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-3 lg:px-4 py-1 lg:py-1.5 rounded-full text-xs font-semibold shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-60" disabled={commenting}>{commenting ? '...' : 'Comment'}</button>
          </form>
        </div>
      )}
    </article>
  )
}

export default PostCard
