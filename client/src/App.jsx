import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './components/PublicLayout';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import AlumniDirectoryPage from './pages/AlumniDirectoryPage';
import AlumniProfilePage from './pages/AlumniProfilePage';
import JobsPage from './pages/JobsPage';
import JobDetailPage from './pages/JobDetailPage';
import EventsPage from './pages/EventsPage';
import NewsPage from './pages/NewsPage';
import GalleryPage from './pages/GalleryPage';
import MentorshipPage from './pages/MentorshipPage';
import IncubationPage from './pages/IncubationPage';
import StartupDetailPage from './pages/StartupDetailPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ProfilePage from './pages/ProfilePage';
import AdminLayout from './admin/AdminLayout';
import AdminDashboardPage from './admin/AdminDashboardPage';
import AdminUsersPage from './admin/AdminUsersPage';
import AdminJobsPage from './admin/AdminJobsPage';
import AdminAchieversPage from './admin/AdminAchieversPage';
import AdminEventsPage from './admin/AdminEventsPage';
import AdminNewsPage from './admin/AdminNewsPage';
import AdminGalleryPage from './admin/AdminGalleryPage';
import AdminQuotesPage from './admin/AdminQuotesPage';
import AdminMessagesPage from './admin/AdminMessagesPage';
import AdminStartupsPage from './admin/AdminStartupsPage';

export default function App() {
  return (
    <Routes>
      {/* Public Website Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/alumni" element={<AlumniDirectoryPage />} />
        <Route path="/alumni/:id" element={<AlumniProfilePage />} />
        <Route path="/incubation" element={<IncubationPage />} />
        <Route path="/incubation/:id" element={<StartupDetailPage />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/jobs/:id" element={<JobDetailPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/mentorship" element={<MentorshipPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Protected Admin Dashboard Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute requireAdmin>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="alumni" element={<AdminUsersPage role="alumni" />} />
        <Route path="students" element={<AdminUsersPage role="student" />} />
        <Route path="jobs" element={<AdminJobsPage />} />
        <Route path="startups" element={<AdminStartupsPage />} />
        <Route path="events" element={<AdminEventsPage />} />
        <Route path="news" element={<AdminNewsPage />} />
        <Route path="achievers" element={<AdminAchieversPage />} />
        <Route path="gallery" element={<AdminGalleryPage />} />
        <Route path="quotes" element={<AdminQuotesPage />} />
        <Route path="messages" element={<AdminMessagesPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
