import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI, aiAPI } from '../services/api';
import { User, Briefcase, Code, Save, Plus, X, Lock, Lightbulb, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import './ProfilePage.css';

const EXPERIENCE_LEVELS = ['fresher', 'junior', 'mid', 'senior', 'lead'];
const POPULAR_SKILLS = ['React', 'Node.js', 'Python', 'Java', 'TypeScript', 'SQL', 'AWS', 'Docker', 'MongoDB', 'Go', 'Rust', 'GraphQL'];

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [resumeTips, setResumeTips] = useState(null);
  const [loadingTips, setLoadingTips] = useState(false);

  const [form, setForm] = useState({
    name: user?.name || '',
    targetRole: user?.targetRole || '',
    experienceLevel: user?.experienceLevel || 'fresher',
    skills: user?.skills || [],
  });

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const addSkill = (s) => {
    const skill = s || skillInput.trim();
    if (skill && !form.skills.includes(skill) && form.skills.length < 15) {
      setForm(p => ({ ...p, skills: [...p.skills, skill] }));
      setSkillInput('');
    }
  };

  const removeSkill = (s) => setForm(p => ({ ...p, skills: p.skills.filter(x => x !== s) }));

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const { data } = await userAPI.updateProfile({
        name: form.name,
        targetRole: form.targetRole,
        experienceLevel: form.experienceLevel,
        skills: form.skills,
      });
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!pwForm.currentPassword || !pwForm.newPassword) return toast.error('Please fill all fields.');
    if (pwForm.newPassword !== pwForm.confirmPassword) return toast.error('New passwords do not match.');
    if (pwForm.newPassword.length < 6) return toast.error('Password must be at least 6 characters.');
    setSaving(true);
    try {
      await userAPI.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password.');
    } finally {
      setSaving(false);
    }
  };

  const handleGetResumeTips = async () => {
    setLoadingTips(true);
    try {
      const { data } = await aiAPI.getResumeTips({
        jobRole: form.targetRole,
        skills: form.skills,
        experienceLevel: form.experienceLevel,
      });
      setResumeTips(data.tips);
      toast.success('Resume tips generated!');
    } catch {
      toast.error('Failed to generate tips.');
    } finally {
      setLoadingTips(false);
    }
  };

  const completionFields = [
    { label: 'Name', done: !!form.name },
    { label: 'Target Role', done: !!form.targetRole },
    { label: 'Skills (3+)', done: form.skills.length >= 3 },
    { label: 'Experience Level', done: !!form.experienceLevel },
  ];
  const completion = Math.round((completionFields.filter(f => f.done).length / completionFields.length) * 100);

  return (
    <div className="page profile-page animate-fadeIn">
      <div className="profile-header">
        <div className="profile-avatar-large">{user?.name?.[0]?.toUpperCase()}</div>
        <div>
          <h1>{user?.name}</h1>
          <p className="text-muted">{user?.email}</p>
          <div className="profile-badges">
            {user?.targetRole && <span className="badge badge-accent"><Briefcase size={11} /> {user.targetRole}</span>}
            <span className="badge badge-blue">{user?.experienceLevel}</span>
          </div>
        </div>
        <div className="profile-completion">
          <div className="completion-ring">
            <svg viewBox="0 0 60 60" width="60" height="60">
              <circle cx="30" cy="30" r="24" fill="none" stroke="var(--border)" strokeWidth="6" />
              <circle cx="30" cy="30" r="24" fill="none" stroke="var(--accent)" strokeWidth="6"
                strokeDasharray={`${(completion / 100) * 2 * Math.PI * 24} 999`}
                strokeLinecap="round"
                style={{ transform: 'rotate(-90deg)', transformOrigin: '30px 30px' }} />
              <text x="30" y="34" textAnchor="middle"
                style={{ fill: 'var(--text)', fontSize: 12, fontWeight: 700, fontFamily: 'Syne, sans-serif' }}>
                {completion}%
              </text>
            </svg>
          </div>
          <span className="text-xs text-muted">Profile<br />complete</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="profile-tabs">
        {['profile', 'security', 'resume-tips'].map(t => (
          <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t === 'profile' ? <><User size={15} /> Profile</> :
             t === 'security' ? <><Lock size={15} /> Security</> :
             <><Lightbulb size={15} /> Resume Tips</>}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {tab === 'profile' && (
        <div className="card profile-form animate-fadeIn">
          <h3>Personal Information</h3>
          <div className="form-grid">
            <div className="input-group">
              <label className="input-label">Full Name</label>
              <input className="input" value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="input-group">
              <label className="input-label">Target Job Role</label>
              <input className="input" placeholder="e.g. Frontend Developer"
                value={form.targetRole}
                onChange={e => setForm(p => ({ ...p, targetRole: e.target.value }))} />
            </div>
            <div className="input-group">
              <label className="input-label">Experience Level</label>
              <select className="input" value={form.experienceLevel}
                onChange={e => setForm(p => ({ ...p, experienceLevel: e.target.value }))}>
                {EXPERIENCE_LEVELS.map(l => (
                  <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>
                ))}
              </select>
            </div>
            <div className="input-group" style={{ gridColumn: '1 / -1' }}>
              <label className="input-label">Skills</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="input" placeholder="Add a skill..."
                  value={skillInput}
                  onChange={e => setSkillInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())} />
                <button className="btn btn-secondary" onClick={() => addSkill()}><Plus size={16} /></button>
              </div>
              <div className="quick-skill-tags">
                {POPULAR_SKILLS.map(s => (
                  <button key={s} type="button"
                    className={`quick-skill ${form.skills.includes(s) ? 'active' : ''}`}
                    onClick={() => form.skills.includes(s) ? removeSkill(s) : addSkill(s)}>
                    {s}
                  </button>
                ))}
              </div>
              {form.skills.length > 0 && (
                <div className="skill-tag-list">
                  {form.skills.map(s => (
                    <span key={s} className="skill-tag-item">
                      {s}
                      <button onClick={() => removeSkill(s)}><X size={12} /></button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="profile-completion-checklist">
            {completionFields.map(f => (
              <span key={f.label} className={`check-item ${f.done ? 'done' : ''}`}>
                {f.done ? '✓' : '○'} {f.label}
              </span>
            ))}
          </div>

          <button className="btn btn-primary" onClick={handleSaveProfile} disabled={saving}>
            {saving ? <span className="spinner" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white', width: 16, height: 16 }} /> : <Save size={16} />}
            Save Changes
          </button>
        </div>
      )}

      {/* Security Tab */}
      {tab === 'security' && (
        <div className="card profile-form animate-fadeIn">
          <h3>Change Password</h3>
          <div className="form-grid" style={{ maxWidth: 480 }}>
            <div className="input-group">
              <label className="input-label">Current Password</label>
              <input type="password" className="input"
                value={pwForm.currentPassword}
                onChange={e => setPwForm(p => ({ ...p, currentPassword: e.target.value }))} />
            </div>
            <div className="input-group">
              <label className="input-label">New Password</label>
              <input type="password" className="input" placeholder="Min. 6 characters"
                value={pwForm.newPassword}
                onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))} />
            </div>
            <div className="input-group">
              <label className="input-label">Confirm New Password</label>
              <input type="password" className="input"
                value={pwForm.confirmPassword}
                onChange={e => setPwForm(p => ({ ...p, confirmPassword: e.target.value }))} />
            </div>
          </div>
          <button className="btn btn-primary" onClick={handleChangePassword} disabled={saving}>
            <Lock size={16} /> Update Password
          </button>
        </div>
      )}

      {/* Resume Tips Tab */}
      {tab === 'resume-tips' && (
        <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <h3>AI Resume Tips</h3>
            <p style={{ color: 'var(--text-2)', fontSize: '0.875rem', margin: '8px 0 16px' }}>
              Get personalized resume tips based on your target role and skills using AI.
            </p>
            <button className="btn btn-primary" onClick={handleGetResumeTips} disabled={loadingTips || !form.targetRole}>
              {loadingTips
                ? <><span className="spinner" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white', width: 16, height: 16 }} /> Generating...</>
                : <><Sparkles size={16} /> Generate Resume Tips</>
              }
            </button>
            {!form.targetRole && <p className="text-xs text-muted" style={{ marginTop: 8 }}>Set your target role in the Profile tab first.</p>}
          </div>

          {resumeTips && (
            <div className="tips-list-cards animate-fadeIn">
              {resumeTips.map((tip, i) => (
                <div key={i} className={`card tip-card priority-${tip.priority}`}>
                  <div className="tip-header">
                    <span className={`badge badge-${tip.priority === 'high' ? 'red' : tip.priority === 'medium' ? 'yellow' : 'green'}`}>
                      {tip.priority}
                    </span>
                    <h4>{tip.title}</h4>
                  </div>
                  <p>{tip.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
