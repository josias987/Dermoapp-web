import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { AdminPage } from './pages/AdminPage';
import { LoginPage } from './pages/LoginPage';
import { PublicPage } from './pages/PublicPage';
import './styles/landing.css';
import './styles/gallery.css';
import './styles/admin.css';

function App() {
  return <BrowserRouter basename={import.meta.env.BASE_URL}><AuthProvider><Routes>
    <Route path="/" element={<PublicPage />} />
    <Route path="/galeria" element={<PublicPage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/admin" element={<AdminPage />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></AuthProvider></BrowserRouter>;
}

ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
