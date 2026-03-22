import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'

import LoginPage          from './pages/Login'
import AppLayout          from './components/layout/AppLayout'
import TenantsPage        from './pages/super-admin/TenantsPage'
import AdminDashboard     from './pages/admin/AdminDashboard'
import UsersPage          from './pages/admin/UsersPage'
import AdminCoursesPage   from './pages/admin/AdminCoursesPage'
import InstructorDashboard from './pages/instructor/InstructorDashboard'
import MyCourses          from './pages/instructor/MyCourses'
import CourseBuilder      from './pages/instructor/CourseBuilder'
import GradingPage        from './pages/instructor/GradingPage'
import CourseCatalog      from './pages/student/CourseCatalog'
import MyLearning         from './pages/student/MyLearning'
import LessonViewer       from './pages/student/LessonViewer'
import StudentAssignments from './pages/student/StudentAssignments'

function RequireAuth({ children, roles }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

function HomeRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  const routes = {
    SUPER_ADMIN: '/super-admin/tenants',
    ADMIN:       '/admin/dashboard',
    INSTRUCTOR:  '/instructor/dashboard',
    STUDENT:     '/catalog',
  }
  return <Navigate to={routes[user.role] || '/login'} replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{
          duration: 3000,
          style: { fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '.9rem' }
        }}/>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/"      element={<HomeRedirect />} />

          {/* Super Admin */}
          <Route element={<RequireAuth roles={['SUPER_ADMIN']}><AppLayout /></RequireAuth>}>
            <Route path="/super-admin/tenants" element={<TenantsPage />} />
          </Route>

          {/* Admin */}
          <Route element={<RequireAuth roles={['ADMIN']}><AppLayout /></RequireAuth>}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users"     element={<UsersPage />} />
            <Route path="/admin/courses"   element={<AdminCoursesPage />} />
          </Route>

          {/* Instructor */}
          <Route element={<RequireAuth roles={['INSTRUCTOR']}><AppLayout /></RequireAuth>}>
            <Route path="/instructor/dashboard"         element={<InstructorDashboard />} />
            <Route path="/instructor/courses"           element={<MyCourses />} />
            <Route path="/instructor/courses/:id/build" element={<CourseBuilder />} />
            <Route path="/instructor/grading"           element={<GradingPage />} />
          </Route>

          {/* Student */}
          <Route element={<RequireAuth roles={['STUDENT']}><AppLayout /></RequireAuth>}>
            <Route path="/catalog"                                   element={<CourseCatalog />} />
            <Route path="/my-learning"                               element={<MyLearning />} />
            <Route path="/courses/:courseId/lessons/:lessonId"       element={<LessonViewer />} />
            <Route path="/assignments"                               element={<StudentAssignments />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
