/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Home from './pages/Home';
import PostPage from './pages/PostPage';
import EditPage from './pages/EditPage';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Layout from './components/Layout';

function PrivateRoute({ children, roles }: { children: React.ReactNode, roles?: string[] }) {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Layout><Login /></Layout>} />
          
          <Route path="/" element={<Layout><Home /></Layout>} />
          <Route path="/post/:id" element={<Layout><PostPage /></Layout>} />
          
          <Route 
            path="/dashboard" 
            element={
              <Layout>
                <PrivateRoute roles={['admin', 'author']}>
                  <Dashboard />
                </PrivateRoute>
              </Layout>
            } 
          />
          
          <Route 
            path="/edit/:id" 
            element={
              <Layout>
                <PrivateRoute roles={['admin', 'author']}>
                  <EditPage />
                </PrivateRoute>
              </Layout>
            } 
          />
          <Route 
            path="/create" 
            element={
              <Layout>
                <PrivateRoute roles={['admin', 'author']}>
                  <EditPage />
                </PrivateRoute>
              </Layout>
            } 
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

