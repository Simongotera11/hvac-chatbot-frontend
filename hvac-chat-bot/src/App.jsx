import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Account from './components/auth/Account';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ManualRedirect from './components/chat/ManualRedirect';
import ChatInterface from './components/chat/ChatInterface';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/manual/:messageId/:sourceId" element={<ProtectedRoute><ManualRedirect /></ProtectedRoute>} />
          <Route path="/account" element={<ProtectedRoute><Account mode="settings" /></ProtectedRoute>} />
          <Route path="/forgot-password" element={<Account mode="forgot" />} />
          <Route path="/check-email" element={<Account mode="check" />} />
          <Route path="/verified" element={<Account mode="verified" />} />
          <Route path="/reset-password" element={<Account mode="reset" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/chat"
            element={
              <ProtectedRoute>
                <ChatInterface />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/chat" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
