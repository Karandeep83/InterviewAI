import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Brain, Mail, Lock, Eye, EyeOff, Sparkles, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import './AuthPages.css';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Please fill in all fields.');
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-orb orb-1" />
        <div className="auth-orb orb-2" />
        <div className="auth-grid" />
      </div>

      <div className="auth-container">
        <div className="auth-card animate-fadeIn">
          <div className="auth-logo">
            <div className="logo-icon"><Brain size={24} /></div>
            <span>InterviewAI</span>
          </div>

          <div className="auth-header">
            <h1>Welcome back</h1>
            <p>Continue your interview preparation journey</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="input-group">
              <label className="input-label">Email</label>
              <div className="input-wrapper">
                <Mail size={16} className="input-icon" />
                <input
                  type="email"
                  className="input with-icon"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Password</label>
              <div className="input-wrapper">
                <Lock size={16} className="input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input with-icon with-suffix"
                  placeholder="Your password"
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  autoComplete="current-password"
                />
                <button type="button" className="input-suffix" onClick={() => setShowPassword(p => !p)}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading}>
              {loading ? <span className="spinner" /> : <><span>Sign In</span><ArrowRight size={18} /></>}
            </button>
          </form>

          <div className="auth-divider"><span>New here?</span></div>

          <Link to="/register" className="btn btn-secondary btn-lg" style={{ justifyContent: 'center' }}>
            <Sparkles size={16} />
            Create an Account
          </Link>

          <div className="demo-hint">
            <span>Demo: </span>
            <button
              type="button"
              className="link-btn"
              onClick={() => setForm({ email: 'demo@interviewai.com', password: 'demo123' })}
            >
              use demo credentials
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
