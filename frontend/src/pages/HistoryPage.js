import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { interviewAPI } from '../services/api';
import { Search, Filter, Trash2, ExternalLink, Clock, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import './HistoryPage.css';

const STATUS_COLORS = {
  completed: 'badge-green',
  'in-progress': 'badge-yellow',
  pending: 'badge-blue',
  abandoned: 'badge-red',
};

export default function HistoryPage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (statusFilter) params.status = statusFilter;
      if (search) params.jobRole = search;
      const { data } = await interviewAPI.getAll(params);
      setSessions(data.sessions);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSessions(); }, [page, statusFilter, search]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this session?')) return;
    try {
      await interviewAPI.delete(id);
      toast.success('Session deleted.');
      fetchSessions();
    } catch {
      toast.error('Failed to delete.');
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const formatTime = (s) => s ? `${Math.floor(s / 60)}m ${s % 60}s` : '—';

  return (
    <div className="page history-page animate-fadeIn">
      <div className="history-header">
        <div>
          <h1>Session History</h1>
          <p className="text-muted">Review your past interview sessions and track progress</p>
        </div>
      </div>

      <div className="history-filters card">
        <div className="filter-search">
          <Search size={16} className="filter-icon" />
          <input className="input" placeholder="Search by role..."
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <div className="filter-status">
          <Filter size={16} style={{ color: 'var(--text-3)' }} />
          <select className="input" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="in-progress">In Progress</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="sessions-grid">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: 160, borderRadius: 16 }} />)}
        </div>
      ) : sessions.length === 0 ? (
        <div className="empty-history card">
          <Clock size={48} style={{ color: 'var(--text-3)' }} />
          <h3>No sessions found</h3>
          <p>Start a new interview session to see your history here.</p>
          <Link to="/interview/new" className="btn btn-primary">Start Interview</Link>
        </div>
      ) : (
        <div className="sessions-grid">
          {sessions.map(s => (
            <div key={s._id} className="card session-card">
              <div className="sc-header">
                <span className={`badge ${STATUS_COLORS[s.status] || 'badge-blue'}`}>
                  {s.status}
                </span>
                <button className="btn btn-ghost btn-sm delete-btn" onClick={() => handleDelete(s._id)}
                  title="Delete session">
                  <Trash2 size={14} />
                </button>
              </div>
              <h3 className="sc-title">{s.title}</h3>
              <div className="sc-meta">
                <span>{s.jobRole}</span>
                <span>·</span>
                <span>{s.sessionType}</span>
              </div>
              <div className="sc-stats">
                <div className="sc-stat">
                  <CheckCircle2 size={13} />
                  <span>{s.questions?.length || 0} questions</span>
                </div>
                <div className="sc-stat">
                  <Clock size={13} />
                  <span>{formatDate(s.createdAt)}</span>
                </div>
              </div>
              {s.status === 'completed' && (
                <div className="sc-score-bar">
                  <div className="sc-score-fill" style={{
                    width: `${s.overallScore}%`,
                    background: s.overallScore >= 75 ? 'var(--green)' : s.overallScore >= 50 ? 'var(--yellow)' : 'var(--red)'
                  }} />
                  <span className="sc-score-label">{s.overallScore}%</span>
                </div>
              )}
              <div className="sc-actions">
                {s.status === 'completed' ? (
                  <Link to={`/interview/${s._id}/results`} className="btn btn-secondary btn-sm">
                    <ExternalLink size={14} /> View Results
                  </Link>
                ) : (
                  <Link to={`/interview/${s._id}`} className="btn btn-primary btn-sm">
                    Continue →
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {pagination.pages > 1 && (
        <div className="pagination">
          <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
          <span className="text-muted text-sm">Page {page} of {pagination.pages}</span>
          <button className="btn btn-secondary btn-sm" disabled={page === pagination.pages} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}
