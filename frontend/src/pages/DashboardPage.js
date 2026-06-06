import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { interviewAPI } from '../services/api';
import {
  Target, TrendingUp, CheckCircle, Zap, Plus,
  Clock, ChevronRight, Trophy, BarChart3, Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';
import './DashboardPage.css';

const ScoreRing = ({ score, size = 80 }) => {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  const filled = (score / 100) * c;
  const color = score >= 80 ? 'var(--green)' : score >= 60 ? 'var(--yellow)' : 'var(--red)';
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--border)" strokeWidth={8} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={8}
        strokeDasharray={`${filled} ${c}`} strokeLinecap="round" style={{ transition: 'stroke-dasharray 1s ease' }} />
      <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="middle"
        style={{ transform: 'rotate(90deg)', transformOrigin: '50% 50%', fill: color, fontSize: 18, fontWeight: 700, fontFamily: 'Syne, sans-serif' }}>
        {score}
      </text>
    </svg>
  );
};

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    interviewAPI.getStats()
      .then(r => setStats(r.data.stats))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false));
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const statCards = [
    { icon: BarChart3, label: 'Total Sessions', value: stats?.totalSessions ?? 0, color: 'var(--accent-2)' },
    { icon: Trophy, label: 'Avg. Score', value: stats?.avgScore ? `${stats.avgScore}%` : '—', color: 'var(--yellow)' },
    { icon: CheckCircle, label: 'Questions Done', value: user?.stats?.totalQuestions ?? 0, color: 'var(--green)' },
    { icon: Zap, label: 'Streak', value: `${user?.stats?.streak ?? 0} days`, color: 'var(--blue)' },
  ];

  return (
    <div className="page dashboard-page animate-fadeIn">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 className="greeting">{greeting}, {user?.name?.split(' ')[0]}! <span>👋</span></h1>
          <p className="greeting-sub">
            {user?.targetRole
              ? `Preparing for ${user.targetRole} role`
              : 'Ready to ace your next interview?'}
          </p>
        </div>
        <button className="btn btn-primary btn-lg" onClick={() => navigate('/interview/new')}>
          <Plus size={18} />
          Start Interview
        </button>
      </div>

      {/* Stats row */}
      <div className="stats-row">
        {statCards.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="stat-card card">
            <div className="stat-icon" style={{ background: `${color}22`, color }}><Icon size={20} /></div>
            <div className="stat-info">
              <span className="stat-value">{loading ? '—' : value}</span>
              <span className="stat-label">{label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        {/* Recent sessions */}
        <div className="card recent-card">
          <div className="card-header">
            <h2><Clock size={18} /> Recent Sessions</h2>
            <Link to="/history" className="btn btn-ghost btn-sm">View all <ChevronRight size={14} /></Link>
          </div>
          {loading ? (
            <div className="sessions-list">
              {[1,2,3].map(i => <div key={i} className="skeleton session-skeleton" />)}
            </div>
          ) : stats?.recentSessions?.length > 0 ? (
            <div className="sessions-list">
              {stats.recentSessions.map(s => (
                <Link key={s.id} to={`/interview/${s.id}/results`} className="session-item">
                  <div className="session-info">
                    <span className="session-title">{s.title}</span>
                    <span className="session-meta">{s.jobRole} · {s.questionsAnswered} questions</span>
                  </div>
                  <ScoreRing score={s.score} size={52} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Target size={36} className="text-muted" />
              <p>No sessions yet. Start your first mock interview!</p>
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/interview/new')}>
                <Plus size={14} /> Start Now
              </button>
            </div>
          )}
        </div>

        {/* Quick start */}
        <div className="quick-start-card">
          <div className="card quick-ai-card card-glow">
            <div className="badge badge-accent" style={{ marginBottom: 12 }}><Sparkles size={12} /> AI Powered</div>
            <h3>AI Interview Coach</h3>
            <p>Get personalized feedback, practice behavioral questions, and improve your technique with our AI coach.</p>
            <button className="btn btn-secondary" onClick={() => navigate('/coach')}>
              Chat with AI Coach <ChevronRight size={16} />
            </button>
          </div>

          <div className="card tips-card">
            <h3><TrendingUp size={16} /> Quick Tips</h3>
            <ul className="tips-list">
              <li>Use the STAR method for behavioral questions</li>
              <li>Practice aloud — it improves recall by 40%</li>
              <li>Review your weak areas first</li>
              <li>Take breaks between sessions for retention</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
