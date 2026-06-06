import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, History, Bot, User, LogOut,
  Brain, Menu, X, Plus, ChevronRight, Sparkles
} from 'lucide-react';
import './Layout.css';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/history', icon: History, label: 'History' },
  { to: '/coach', icon: Bot, label: 'AI Coach' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="layout">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">
            <div className="logo-icon"><Brain size={20} /></div>
            <span className="logo-text">InterviewAI</span>
          </div>
          <button className="sidebar-close btn btn-ghost btn-sm" onClick={() => setSidebarOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <button className="btn btn-primary start-btn" onClick={() => { navigate('/interview/new'); setSidebarOpen(false); }}>
          <Plus size={16} />
          New Interview
          <Sparkles size={14} style={{ marginLeft: 'auto' }} />
        </button>

        <nav className="sidebar-nav">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
              <ChevronRight size={14} className="nav-arrow" />
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div className="user-details">
              <span className="user-name">{user?.name}</span>
              <span className="user-role">{user?.targetRole || 'Set your target role'}</span>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm logout-btn" onClick={logout}>
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="main-wrapper">
        {/* Top bar (mobile) */}
        <header className="topbar">
          <button className="btn btn-ghost btn-sm" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
          <div className="logo small">
            <div className="logo-icon small"><Brain size={16} /></div>
            <span className="logo-text">InterviewAI</span>
          </div>
          <div style={{ width: 36 }} />
        </header>

        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
