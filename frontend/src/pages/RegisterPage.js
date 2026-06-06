import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Brain, Mail, Lock, User, Briefcase, Plus, X, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import './AuthPages.css';

const EXPERIENCE_LEVELS = ['fresher', 'junior', 'mid', 'senior', 'lead'];

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    targetRole: '', experienceLevel: 'fresher', skills: []
  });
  const [skillInput, setSkillInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const addSkill = () => {
    const skill = skillInput.trim();
    if (skill && !form.skills.includes(skill) && form.skills.length < 10) {
      setForm(p => ({ ...p, skills: [...p.skills, skill] }));
      setSkillInput('');
    }
  };

  const removeSkill = (skill) => setForm(p => ({ ...p, skills: p.skills.filter(s => s !== skill) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return toast.error('Please fill required fields.');
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match.');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters.');
    setLoading(true);
    try {
      await register({
        name: form.name, email: form.email, password: form.password,
        targetRole: form.targetRole, experienceLevel: form.experienceLevel, skills: form.skills
      });
      toast.success('Account created! Welcome aboard 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed.');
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
      <div className="auth-container" style={{ maxWidth: 480 }}>
        <div className="auth-card animate-fadeIn">
          <div className="auth-logo">
            <div className="logo-icon"><Brain size={24} /></div>
            <span>InterviewAI</span>
          </div>
          <div className="auth-header">
            <h1>Get started</h1>
            <p>Create your account and begin preparing</p>
          </div>
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="input-group">
                <label className="input-label">Full Name *</label>
                <div className="input-wrapper">
                  <User size={16} className="input-icon" />
                  <input className="input with-icon" placeholder="John Doe"
                    value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Experience Level</label>
                <select className="input" value={form.experienceLevel}
                  onChange={e => setForm(p => ({ ...p, experienceLevel: e.target.value }))}>
                  {EXPERIENCE_LEVELS.map(l => <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Email *</label>
              <div className="input-wrapper">
                <Mail size={16} className="input-icon" />
                <input type="email" className="input with-icon" placeholder="you@example.com"
                  value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Target Job Role</label>
              <div className="input-wrapper">
                <Briefcase size={16} className="input-icon" />
                <input className="input with-icon" placeholder="e.g. Frontend Developer, Data Scientist"
                  value={form.targetRole} onChange={e => setForm(p => ({ ...p, targetRole: e.target.value }))} />
              </div>
            </div>
            <div className="grid-2">
              <div className="input-group">
                <label className="input-label">Password *</label>
                <div className="input-wrapper">
                  <Lock size={16} className="input-icon" />
                  <input type="password" className="input with-icon" placeholder="Min. 6 chars"
                    value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Confirm Password *</label>
                <div className="input-wrapper">
                  <Lock size={16} className="input-icon" />
                  <input type="password" className="input with-icon" placeholder="Repeat password"
                    value={form.confirmPassword} onChange={e => setForm(p => ({ ...p, confirmPassword: e.target.value }))} />
                </div>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Skills (optional)</label>
              <div className="skills-input-group">
                <input className="input" placeholder="e.g. React, Node.js, Python"
                  value={skillInput}
                  onChange={e => setSkillInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())} />
                <button type="button" className="btn btn-secondary" onClick={addSkill}><Plus size={16} /></button>
              </div>
              {form.skills.length > 0 && (
                <div className="skill-tags">
                  {form.skills.map(s => (
                    <span key={s} className="skill-tag">
                      {s}
                      <button type="button" onClick={() => removeSkill(s)}><X size={12} /></button>
                    </span>
                  ))}
                </div>
              )}
            </div>
            <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading}>
              {loading ? <span className="spinner" /> : <><span>Create Account</span><ArrowRight size={18} /></>}
            </button>
          </form>
          <div className="auth-divider"><span>Have an account?</span></div>
          <Link to="/login" className="btn btn-secondary btn-lg" style={{ justifyContent: 'center' }}>Sign In</Link>
        </div>
      </div>
    </div>
  );
}
