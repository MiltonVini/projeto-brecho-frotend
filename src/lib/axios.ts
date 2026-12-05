import axios from "axios"

const apiUrl = import.meta.env.VITE_API_URL
const emailApiUrl = import.meta.env.VITE_EMAIL_SERVICE_API_URL

export const emailServiceApi = axios.create({
    baseURL: emailApiUrl
})

export const api = axios.create({
    baseURL: apiUrl,
    withCredentials: true,
    headers: { "Content-Type": "application/json" },
})

api.defaults.withCredentials = true

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('authToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  
    return config
  }, (error) => {
    return Promise.reject(error)
  })

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('authToken')

            if (window.location.pathname !== '/') {
                window.location.assign('/')
            }
        }

        return Promise.reject(error)
    }
)
