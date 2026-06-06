import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { interviewAPI } from '../services/api';
import {
  Trophy, CheckCircle, AlertCircle, ArrowRight, TrendingUp,
  BookOpen, Star, ChevronDown, ChevronUp, RotateCcw
} from 'lucide-react';
import toast from 'react-hot-toast';
import './ResultsPage.css';

const getGrade = (score) => {
  if (score >= 90) return { label: 'Excellent', color: 'var(--green)' };
  if (score >= 75) return { label: 'Good', color: 'var(--blue)' };
  if (score >= 60) return { label: 'Average', color: 'var(--yellow)' };
  if (score >= 40) return { label: 'Needs Work', color: 'var(--red)' };
  return { label: 'Keep Practicing', color: 'var(--red)' };
};

export default function ResultsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedQ, setExpandedQ] = useState(null);

  useEffect(() => {
    interviewAPI.getOne(id)
      .then(r => setSession(r.data.session))
      .catch(() => { toast.error('Session not found.'); navigate('/dashboard'); })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: 16, color: 'var(--text-2)' }}>
      <div style={{ width: 40, height: 40, border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      Loading results...
    </div>
  );

  if (!session) return null;

  const grade = getGrade(session.overallScore);
  const answered = session.questions.filter(q => q.answered);
  const avgScore = answered.length > 0
    ? (answered.reduce((a, q) => a + q.score, 0) / answered.length).toFixed(1)
    : 0;

  return (
    <div className="page results-page animate-fadeIn">
      {/* Score hero */}
      <div className="card score-hero">
        <div className="hero-left">
          <div className="hero-badge">
            <Trophy size={18} />
            Interview Complete
          </div>
          <h1>{session.title}</h1>
          <p className="hero-sub">{session.jobRole} · {session.sessionType} · {answered.length}/{session.questions.length} answered</p>

          <div className="grade-display" style={{ color: grade.color }}>
            <span className="grade-label">{grade.label}</span>
          </div>

          {session.aiFeedbackSummary && (
            <p className="summary-text">{session.aiFeedbackSummary}</p>
          )}

          <div className="hero-actions">
            <button className="btn btn-primary" onClick={() => navigate('/interview/new')}>
              <RotateCcw size={16} /> New Interview
            </button>
            <Link to="/history" className="btn btn-secondary">View All Sessions</Link>
          </div>
        </div>

        <div className="hero-score">
          <svg viewBox="0 0 140 140" width="140" height="140">
            <circle cx="70" cy="70" r="60" fill="none" stroke="var(--border)" strokeWidth="12" />
            <circle cx="70" cy="70" r="60" fill="none" stroke={grade.color}
              strokeWidth="12"
              strokeDasharray={`${(session.overallScore / 100) * 2 * Math.PI * 60} ${2 * Math.PI * 60}`}
              strokeLinecap="round"
              style={{ transform: 'rotate(-90deg)', transformOrigin: '70px 70px', transition: 'stroke-dasharray 1.5s ease' }}
            />
            <text x="70" y="64" textAnchor="middle" fill={grade.color} style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800 }}>
              {session.overallScore}
            </text>
            <text x="70" y="84" textAnchor="middle" fill="var(--text-3)" style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13 }}>
              / 100
            </text>
          </svg>
        </div>
      </div>

      {/* Strengths & Improvements */}
      {(session.strengths?.length > 0 || session.improvements?.length > 0) && (
        <div className="grid-2">
          {session.strengths?.length > 0 && (
            <div className="card">
              <h3 className="section-heading green"><CheckCircle size={16} /> Top Strengths</h3>
              <ul className="insight-list">
                {session.strengths.map((s, i) => <li key={i}><CheckCircle size={12} className="text-green" />{s}</li>)}
              </ul>
            </div>
          )}
          {session.improvements?.length > 0 && (
            <div className="card">
              <h3 className="section-heading yellow"><TrendingUp size={16} /> Areas to Improve</h3>
              <ul className="insight-list">
                {session.improvements.map((s, i) => <li key={i}><AlertCircle size={12} className="text-yellow" />{s}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Per question breakdown */}
      <div className="card breakdown-card">
        <h3 className="section-heading"><BookOpen size={16} /> Question Breakdown</h3>
        <div className="questions-breakdown">
          {session.questions.map((q, i) => (
            <div key={i} className={`breakdown-item ${expandedQ === i ? 'expanded' : ''}`}>
              <button className="breakdown-header" onClick={() => setExpandedQ(expandedQ === i ? null : i)}>
                <div className="bh-left">
                  <span className={`score-dot ${q.answered ? (q.score >= 7 ? 'high' : q.score >= 4 ? 'mid' : 'low') : 'unanswered'}`} />
                  <span className="bh-q">Q{i + 1}: {q.question.length > 80 ? q.question.slice(0, 80) + '...' : q.question}</span>
                </div>
                <div className="bh-right">
                  {q.answered ? (
                    <span className="score-chip" style={{ color: q.score >= 7 ? 'var(--green)' : q.score >= 4 ? 'var(--yellow)' : 'var(--red)' }}>
                      <Star size={12} fill="currentColor" /> {q.score}/10
                    </span>
                  ) : (
                    <span className="badge badge-red" style={{ fontSize: '0.7rem' }}>Skipped</span>
                  )}
                  {expandedQ === i ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </button>
              {expandedQ === i && q.answered && (
                <div className="breakdown-body animate-fadeIn">
                  <div className="bd-section">
                    <h5>Your Answer</h5>
                    <p>{q.userAnswer}</p>
                  </div>
                  {q.aiFeedback && (
                    <div className="bd-section">
                      <h5>AI Feedback</h5>
                      <p>{q.aiFeedback}</p>
                    </div>
                  )}
                  {q.idealAnswer && (
                    <div className="bd-section ideal">
                      <h5><Star size={12} /> Ideal Answer</h5>
                      <p>{q.idealAnswer}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
