import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { AuthProvider } from '@/contexts/AuthContext'
import { AdminAboutPage } from '@/features/admin/AdminAboutPage'
import { AdminContentPage } from '@/features/admin/AdminContentPage'
import { AdminDashboardPage } from '@/features/admin/AdminDashboardPage'
import { AdminEnrolleesPage } from '@/features/admin/AdminEnrolleesPage'
import { AdminInquiriesPage } from '@/features/admin/AdminInquiriesPage'
import { AdminLayout } from '@/features/admin/AdminLayout'
import { AdminSettingsPage } from '@/features/admin/AdminSettingsPage'
import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { MemberDashboardPage } from '@/features/member/MemberDashboardPage'
import { AboutPage } from '@/features/public/AboutPage'
import { BookIntroPage } from '@/features/public/BookIntroPage'
import { BooksPage } from '@/features/public/BooksPage'
import { ContactPage } from '@/features/public/ContactPage'
import { EssayDetailPage } from '@/features/public/EssayDetailPage'
import { EssaysPage } from '@/features/public/EssaysPage'
import { HomePage } from '@/features/public/HomePage'
import { LibraryPage } from '@/features/public/LibraryPage'
import { LuminarianOrderPage } from '@/features/public/LuminarianOrderPage'
import { MembershipApplyPage } from '@/features/public/MembershipApplyPage'
import { MembershipPage } from '@/features/public/MembershipPage'
import { PhilosophyPage } from '@/features/public/PhilosophyPage'
import { SupportPage } from '@/features/public/SupportPage'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="essays" element={<EssaysPage />} />
            <Route path="essays/:slug" element={<EssayDetailPage />} />
            <Route path="books" element={<BooksPage />} />
            <Route path="books/intro" element={<BookIntroPage />} />
            <Route path="philosophy" element={<PhilosophyPage />} />
            <Route path="luminarian-order" element={<LuminarianOrderPage />} />
            <Route path="library" element={<LibraryPage />} />
            <Route path="membership" element={<MembershipPage />} />
            <Route path="membership/apply" element={<MembershipApplyPage />} />
            <Route path="support" element={<SupportPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route
              path="dashboard"
              element={
                <ProtectedRoute>
                  <MemberDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
          <Route
            path="admin"
            element={
              <ProtectedRoute staffOnly>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="about" element={<AdminAboutPage />} />
            <Route path="essays" element={<AdminContentPage section="essays" />} />
            <Route path="books" element={<AdminContentPage section="books" />} />
            <Route path="philosophy" element={<AdminContentPage section="philosophy" />} />
            <Route path="enrollees" element={<AdminEnrolleesPage />} />
            <Route path="membership" element={<Navigate to="/admin/enrollees" replace />} />
            <Route path="inquiries" element={<AdminInquiriesPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Routes>
        <Toaster position="top-center" richColors closeButton />
      </AuthProvider>
    </BrowserRouter>
  )
}