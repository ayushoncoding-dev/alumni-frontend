import { axiosInstance } from "./axios";

export const signup = async(signupData) => {
    const response = await axiosInstance.post("/auth/signup" , signupData)
    return response.data
}

export const getAuthUser = async () => {
    try{
        const res = await axiosInstance.get("/auth/me")
        return res.data;
        
    }catch(error){
        if(error.response?.status !== 401){
            console.error("Error fetching auth user : ", error);
        }
        return { success: false, user: null}
    }
}

export const login = async(loginData) => {
    const response = await axiosInstance.post("/auth/login", loginData);
    return response.data;
}
export const logout = async() => {
    const response = await axiosInstance.post("/auth/logout")
    return response.data;
}

export const changePassword = async(cpData) => {
    const response = await axiosInstance.patch("/auth/changePassword", cpData)
    return response.data;

}
export const getUser = async(id) => {
    try {
        const response = await axiosInstance.get(`/users/${id}`)
        return response.data;
    } catch (error) {
        // If user not found, return null user so UI can gracefully fallback
        if (error.response?.status === 404) return { user: null };
        console.error('Error fetching user', error);
        return { user: null };
    }
}

export const getAllUsers = async() => {
    const response = await axiosInstance.get('/users/all')
    return response.data;
}

export const UpdateUserProfile = async(updateData) =>{
    console.log('API: UpdateUserProfile payload ->', updateData)
    const response = await axiosInstance.patch("/users/me/profile", updateData)
    console.log('API: UpdateUserProfile response ->', response.data)
    return response.data;

}
export const UpdateProfilePhoto = async(profilePhoto) => {
    // backend expects POST /users/me/profile/photo with multipart/form-data
    const response = await axiosInstance.post("/users/me/profile/photo", profilePhoto)
    return response.data;
}
export const post = async(postData) => {
    const response = await axiosInstance.post("/posts", postData)
    return response.data;
}
export const getFeedJob = async() => {
    const response = await axiosInstance.get("/posts/feed")
    return response.data;
}

export  const getPostbyIdorName = async (identifier) => {
    try {
        const response = await axiosInstance.get(`/posts/user/${identifier}`)
        return response.data;
    } catch (err) {
        // fallback to query param form if path param returns 404
        if (err.response?.status === 404) {
            // try ?id=identifier
            const resp2 = await axiosInstance.get(`/posts/user`, { params: { id: identifier } })
            return resp2.data
        }
        throw err
    }
}
export const likeOrdislike = async(id, data) => {
    const response = await axiosInstance.post(`/posts/${id}/reaction`, data)
    return response.data;
}
export const commentOnPost = async (id, data) => {
    const response = await axiosInstance.post(`/posts/${id}/comment` , data)
    return response.data;
}
export const postDelete = async (id) => {
    const response = await axiosInstance.delete(`/posts/${id}`)
    return response.data;
} 

export const createJob = async(formData) => {
    const response = await axiosInstance.post("/jobs", formData)
    return response.data;
}
 
export const applyJob = async (resume, id) => {
    // resume: File object OR string resumeLink OR null
    if (!id) throw new Error('Job id required')

    // If resume is a File, send multipart/form-data
    if (resume instanceof File) {
        const form = new FormData()
        form.append('resume', resume)
        const res = await axiosInstance.post(`/jobs/${id}/apply`, form, {
            headers: { 'Content-Type': 'multipart/form-data' }
        })
        return res.data
    }

    // If resume is a string, send JSON body with resumeLink
    if (typeof resume === 'string' && resume.trim()) {
        const res = await axiosInstance.post(`/jobs/${id}/apply`, { resumeLink: resume })
        return res.data
    }

    // If no resume provided, send empty body (backend will reject)
    const res = await axiosInstance.post(`/jobs/${id}/apply`)
    return res.data
}
export const getAllJob = async(q) => {
    // If `q` provided, pass as query `q` to backend search
    const params = {};
    if (q) params.q = q;
    const response = await axiosInstance.get("/jobs", { params });
    return response.data;
}

export const getMyPostedJob = async() => {
    const res = await axiosInstance.get("/jobs/mine")
    return res.data;
}

export const deleteJob = async (id) => {
    if (!id) throw new Error('Job id required')
    const res = await axiosInstance.delete(`/jobs/${id}`)
    return res.data
}

export const withdrawApplication = async (applicationId) => {
    if (!applicationId) throw new Error('Application id required')
    const res = await axiosInstance.delete(`/jobs/applications/${applicationId}`)
    return res.data
}

export const banUser = async(id) => {
    const res = await axiosInstance.patch(`/admin/users/${id}/ban`)
    return res.data;
}


export const unbanUser = async(id) => {
    const res = await axiosInstance.patch(`/admin/users/${id}/unban`)
    return res.data;
}

// Experience APIs
export const getExperiences = async() => {
    const response = await axiosInstance.get("/experience")
    return response.data;
}

export const addExperience = async(data) => {
    const response = await axiosInstance.post("/experience", data)
    return response.data;
}

export const updateExperience = async ({ id, data }) => {
    const response = await axiosInstance.put(`/experience/${id}`, data)
    return response.data;
}

export const deleteExperience = async (id) => {
    const response = await axiosInstance.delete(`/experience/${id}`)
    return response.data;
}

// Notification APIs
export const getNotifications = async (params = {}) => {
    const res = await axiosInstance.get('/notifications', { params })
    return res.data
}

export const getUnreadCount = async () => {
    const res = await axiosInstance.get('/notifications/unread-count')
    return res.data
}

export const markNotificationRead = async (id) => {
    if (!id) throw new Error('notification id required')
    const res = await axiosInstance.post(`/notifications/${id}/read`)
    return res.data
}

export const markAllNotificationsRead = async () => {
    const res = await axiosInstance.post('/notifications/mark-all-read')
    return res.data
}

// Connection / Social APIs
export const getConnections = async (userId) => {
    const path = userId ? `/connections/${userId}` : '/connections'
    const res = await axiosInstance.get(path)
    return res.data
}

export const sendConnectionRequest = async (recipientId, message = '') => {
    if (!recipientId) throw new Error('recipientId required')
    const res = await axiosInstance.post(`/connections/${recipientId}/request`, { message })
    return res.data
}

export const acceptConnection = async (connectionId) => {
    if (!connectionId) throw new Error('connectionId required')
    const res = await axiosInstance.post(`/connections/${connectionId}/accept`)
    return res.data
}

export const rejectConnection = async (connectionId) => {
    if (!connectionId) throw new Error('connectionId required')
    const res = await axiosInstance.post(`/connections/${connectionId}/reject`)
    return res.data
}

export const removeConnection = async (connectionId) => {
    if (!connectionId) throw new Error('connectionId required')
    const res = await axiosInstance.delete(`/connections/${connectionId}`)
    return res.data
}

// Message APIs
export const createMessage = async ({ receiverId, text }) => {
    if (!receiverId || !text) throw new Error('receiverId and text required')
    const res = await axiosInstance.post('/messages', { receiverId, text })
    return res.data
}

export const getMessages = async ({ otherUserId, page = 1, limit = 50 }) => {
    if (!otherUserId) throw new Error('otherUserId required')
    const res = await axiosInstance.get('/messages', { params: { otherUserId, page, limit } })
    return res.data
}

export const deleteMessage = async (messageId) => {
    if (!messageId) throw new Error('messageId required')
    const res = await axiosInstance.delete(`/messages/${messageId}`)
    return res.data
}

export const markMessageRead = async (messageId) => {
    if (!messageId) throw new Error('messageId required')
    const res = await axiosInstance.post(`/messages/${messageId}/read`)
    return res.data
}

export const markMessageDelivered = async (messageId) => {
    if (!messageId) throw new Error('messageId required')
    const res = await axiosInstance.post(`/messages/${messageId}/delivered`)
    return res.data
}

