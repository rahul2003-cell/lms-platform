import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Attach token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Auth ──────────────────────────────────────────────────────
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
}

// ── Tenants (Super Admin) ─────────────────────────────────────
export const tenantAPI = {
  getAll: (params) => api.get('/super-admin/tenants', { params }),
  getById: (id) => api.get(`/super-admin/tenants/${id}`),
  create: (data) => api.post('/super-admin/tenants', data),
  update: (id, data) => api.put(`/super-admin/tenants/${id}`, data),
  toggle: (id) => api.patch(`/super-admin/tenants/${id}/toggle-active`),
  delete: (id) => api.delete(`/super-admin/tenants/${id}`),
  analytics: (id) => api.get(`/super-admin/tenants/${id}/analytics`),
}

// ── Users ─────────────────────────────────────────────────────
export const userAPI = {
  getAll: (params) => api.get('/users', { params }),
  getMe: () => api.get('/users/me'),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  toggle: (id) => api.patch(`/users/${id}/toggle-active`),
  delete: (id) => api.delete(`/users/${id}`),
}

// ── Courses ───────────────────────────────────────────────────
export const courseAPI = {
  getAll: (params) => api.get('/courses', { params }),
  getMy: (params) => api.get('/courses/my', { params }),
  getById: (id) => api.get(`/courses/${id}`),
  create: (data) => api.post('/courses', data),
  update: (id, data) => api.put(`/courses/${id}`, data),
  delete: (id) => api.delete(`/courses/${id}`),
  // Modules
  createModule: (courseId, data) => api.post(`/courses/${courseId}/modules`, data),
  updateModule: (moduleId, data) => api.put(`/courses/modules/${moduleId}`, data),
  deleteModule: (moduleId) => api.delete(`/courses/modules/${moduleId}`),
  // Lessons
  createLesson: (moduleId, data) => api.post(`/courses/modules/${moduleId}/lessons`, data),
  updateLesson: (lessonId, data) => api.put(`/courses/lessons/${lessonId}`, data),
  deleteLesson: (lessonId) => api.delete(`/courses/lessons/${lessonId}`),
}

// ── Enrollments ───────────────────────────────────────────────
export const enrollmentAPI = {
  enroll: (courseId) => api.post(`/enrollments/${courseId}`),
  unenroll: (courseId) => api.delete(`/enrollments/${courseId}`),
  getMy: (params) => api.get('/enrollments/my', { params }),
  completeLesson: (lessonId) => api.post(`/enrollments/lessons/${lessonId}/complete`),
}

// ── Assignments ───────────────────────────────────────────────
export const assignmentAPI = {
  getByCourse: (courseId) => api.get(`/assignments/course/${courseId}`),
  getById: (id) => api.get(`/assignments/${id}`),
  create: (lessonId, data) => api.post(`/assignments/lesson/${lessonId}`, data),
  update: (id, data) => api.put(`/assignments/${id}`, data),
  delete: (id) => api.delete(`/assignments/${id}`),
  getSubmissions: (id, params) => api.get(`/assignments/${id}/submissions`, { params }),
  getMySubmissions: (params) => api.get('/assignments/submissions/my', { params }),
  submit: (id, data) => api.post(`/assignments/${id}/submit`, data),
  grade: (submissionId, data) => api.patch(`/assignments/submissions/${submissionId}/grade`, data),
}

// ── Analytics ─────────────────────────────────────────────────
export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
}

export default api
