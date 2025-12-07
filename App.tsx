import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Sidebar } from './components/Sidebar';
import { Quiz } from './pages/Quiz';
import { Admin } from './pages/Admin';
import { Ranking } from './pages/Ranking';
import { Profile } from './pages/Profile';
import { Posts } from './pages/Posts';
import { Chatbot } from './pages/Chatbot';
import { User, UserRole } from './types';
import { db } from './services/db';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Check session
    const saved = localStorage.getItem('edulms_current_user');
    if (saved) {
        // Refresh user data from DB to get latest scores
        const parsed = JSON.parse(saved);
        const fresh = db.users.find(parsed.id);
        setUser(fresh || parsed);
    }
  }, []);

  const handleLogin = (u: User) => {
    localStorage.setItem('edulms_current_user', JSON.stringify(u));
    setUser(u);
  };

  const handleLogout = () => {
    localStorage.removeItem('edulms_current_user');
    setUser(null);
  };

  const handleUserUpdate = (u: User) => {
      setUser(u);
      localStorage.setItem('edulms_current_user', JSON.stringify(u));
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Router>
      <div className="flex h-screen bg-gray-50">
        <Sidebar user={user} onLogout={handleLogout} />
        
        <main className="flex-1 ml-64 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard user={user} />} />
            
            {/* Student Routes */}
            {user.role === UserRole.STUDENT && (
                <>
                    <Route path="/learn" element={<Quiz user={user} onUpdateUser={handleUserUpdate}/>} />
                    <Route path="/profile" element={<Profile user={user} />} />
                    <Route path="/chatbot" element={<Chatbot user={user} />} />
                </>
            )}

            {/* Admin Routes */}
            {user.role === UserRole.ADMIN && (
                <>
                    <Route path="/admin/*" element={<Admin />} />
                    <Route path="/docs" element={<Chatbot user={user} />} />
                </>
            )}

            {/* Teacher Routes */}
            {user.role === UserRole.TEACHER && (
                 <Route path="/docs" element={<Chatbot user={user} />} />
            )}

            {/* Shared Routes */}
            <Route path="/posts" element={<Posts user={user} />} />
            <Route path="/ranking" element={<Ranking />} />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
