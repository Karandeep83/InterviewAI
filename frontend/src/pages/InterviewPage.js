import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { interviewAPI, aiAPI } from '../services/api';
import {
  ChevronLeft, ChevronRight, Send, Sparkles, Clock,
  CheckCircle, AlertCircle, Lightbulb, Flag
} from 'lucide-react';
import toast from 'react-hot-toast';
import './InterviewPage.css';

export default function InterviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startTime, setStartTime] = useState(Date.now());
  const [elapsed, setElapsed] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const timerRef = useRef();

  useEffect(() => {
    interviewAPI.getOne(id)
      .then(r => { setSession(r.data.session); setLoading(false); })
      .catch(() => { toast.error('Session not found.'); navigate('/dashboard'); });
    return () => clearInterval(timerRef.current);
  }, [id, navigate]);

  useEffect(() => {
    setStartTime(Date.now());
    timerRef.current = setInterval(() => setElapsed(Math.floor((Date.now() - Date.now()) / 1000)), 1000);
    return () => clearInterval(timerRef.current);
  }, [currentIdx]);

  const currentQ = session?.questions?.[currentIdx];
  const answeredCount = session?.questions?.filter(q => q.answered)?.length || 0;

  const handleSubmitAnswer = async () => {
    if (!answer.trim() || answer.trim().length < 10) {
      return toast.error('Please write a more detailed answer (at least 10 characters).');
    }
    setEvaluating(true);
    try {
      const { data } = await aiAPI.evaluateAnswer({
        question: currentQ.question,
        userAnswer: answer,
        jobRole: session.jobRole,
        category: currentQ.category,
        difficulty: currentQ.difficulty,
      });
      setEvaluation(data.evaluation);
      const timeSpent = Math.floor((Date.now() - startTime) / 1000);
      await interviewAPI.update(id, {
        questionIndex: currentIdx,
        userAnswer: answer,
        aiFeedback: data.evaluation.feedback,
        score: data.evaluation.score,
        timeSpent,
        idealAnswer: data.evaluation.idealAnswer,
      });
      // Refresh session
      const fresh = await interviewAPI.getOne(id);
      setSession(fresh.data.session);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to evaluate answer.');
    } finally {
      setEvaluating(false);
    }
  };

  const goToNext = () => {
    setEvaluation(null);
    setAnswer('');
    if (currentIdx < session.questions.length - 1) {
      setCurrentIdx(p => p + 1);
    }
  };

  const handleFinish = async () => {
    const unanswered = session.questions.filter(q => !q.answered);
    if (unanswered.length > 0 && !window.confirm(`You have ${unanswered.length} unanswered questions. Finish anyway?`)) return;
    setFinishing(true);
    try {
      const answered = session.questions.filter(q => q.answered);
      const overallScore = answered.length > 0
        ? Math.round((answered.reduce((a, q) => a + q.score, 0) / (answered.length * 10)) * 100)
        : 0;

      // Generate AI summary
      let summary = null;
      try {
        const { data } = await aiAPI.generateSummary({
          jobRole: session.jobRole,
          questions: session.questions,
          overallScore
        });
        summary = data.summary;
      } catch (_) {}

      await interviewAPI.update(id, {
        status: 'completed',
        totalTime: Math.floor((Date.now() - startTime) / 1000),
        aiFeedbackSummary: summary?.summary || '',
        strengths: summary?.topStrengths || [],
        improvements: summary?.topImprovements || [],
      });
      navigate(`/interview/${id}/results`);
    } catch (err) {
      toast.error('Failed to complete session.');
    } finally {
      setFinishing(false);
    }
  };

  if (loading) return (
    <div className="interview-loading">
      <div className="loading-spinner" />
      <span>Loading your interview...</span>
    </div>
  );

  if (!session || !currentQ) return null;

  const isAnswered = currentQ.answered;
  const progress = (answeredCount / session.questions.length) * 100;

  return (
    <div className="interview-page animate-fadeIn">
      {/* Progress header */}
      <div className="interview-header">
        <div className="interview-meta">
          <span className="badge badge-accent">{session.jobRole}</span>
          <span className="badge badge-blue">{session.sessionType}</span>
          <span className="text-muted text-sm">{answeredCount}/{session.questions.length} answered</span>
        </div>
        <div className="header-actions">
          <button className="btn btn-danger btn-sm" onClick={handleFinish} disabled={finishing}>
            <Flag size={14} />
            {finishing ? 'Finishing...' : 'Finish'}
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress-bar-wrapper">
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
        </div>
        <span className="progress-label">{Math.round(progress)}%</span>
      </div>

      {/* Question navigation */}
      <div className="question-nav">
        {session.questions.map((q, i) => (
          <button key={i}
            className={`q-nav-dot ${i === currentIdx ? 'current' : ''} ${q.answered ? 'answered' : ''}`}
            onClick={() => { if (!isAnswered || evaluation) { setEvaluation(null); setAnswer(''); setCurrentIdx(i); } }}>
            {q.answered ? <CheckCircle size={10} /> : i + 1}
          </button>
        ))}
      </div>

      <div className="interview-body">
        {/* Question card */}
        <div className="question-area">
          <div className="card question-card">
            <div className="question-meta-row">
              <span className="q-number">Question {currentIdx + 1} of {session.questions.length}</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <span className={`badge badge-${currentQ.difficulty === 'easy' ? 'green' : currentQ.difficulty === 'hard' ? 'red' : 'yellow'}`}>
                  {currentQ.difficulty}
                </span>
                <span className="badge badge-blue">{currentQ.category}</span>
              </div>
            </div>
            <h2 className="question-text">{currentQ.question}</h2>
          </div>

          {/* Answer area */}
          {!isAnswered ? (
            <div className="answer-area card">
              <h3>Your Answer</h3>
              <textarea
                className="input answer-textarea"
                placeholder="Type your detailed answer here. Be thorough — the AI will evaluate the quality of your explanation..."
                value={answer}
                onChange={e => setAnswer(e.target.value)}
                rows={8}
                disabled={evaluating}
              />
              <div className="answer-footer">
                <span className="char-count text-muted text-sm">{answer.length} characters</span>
                <button className="btn btn-primary" onClick={handleSubmitAnswer} disabled={evaluating || answer.trim().length < 10}>
                  {evaluating ? (
                    <><span className="spinner" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white', width: 16, height: 16 }} />
                    Evaluating...</>
                  ) : (
                    <><Send size={16} /> Submit Answer</>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="answer-area card answered">
              <h3><CheckCircle size={16} style={{ color: 'var(--green)' }} /> Your Answer</h3>
              <p className="submitted-answer">{currentQ.userAnswer}</p>
            </div>
          )}
        </div>

        {/* Feedback panel */}
        <div className="feedback-panel">
          {(evaluation || isAnswered) ? (
            <div className="card feedback-card animate-slideIn">
              <div className="feedback-score-header">
                <div className="feedback-title">
                  <Sparkles size={16} style={{ color: 'var(--accent-2)' }} />
                  <h3>AI Feedback</h3>
                </div>
                <div className="score-badge" style={{ background: `${getScoreColor(isAnswered ? currentQ.score : evaluation?.score)}22`, color: getScoreColor(isAnswered ? currentQ.score : evaluation?.score) }}>
                  {isAnswered ? currentQ.score : evaluation?.score}/10
                </div>
              </div>

              <p className="feedback-text">{isAnswered ? currentQ.aiFeedback : evaluation?.feedback}</p>

              {(evaluation?.strengths || []).length > 0 && (
                <div className="feedback-section">
                  <h4><CheckCircle size={14} style={{ color: 'var(--green)' }} /> Strengths</h4>
                  <ul>{(evaluation?.strengths || []).map((s, i) => <li key={i}>{s}</li>)}</ul>
                </div>
              )}

              {(evaluation?.improvements || []).length > 0 && (
                <div className="feedback-section">
                  <h4><AlertCircle size={14} style={{ color: 'var(--yellow)' }} /> Improvements</h4>
                  <ul>{(evaluation?.improvements || []).map((s, i) => <li key={i}>{s}</li>)}</ul>
                </div>
              )}

              {(evaluation?.idealAnswer || currentQ.idealAnswer) && (
                <details className="ideal-answer">
                  <summary><Lightbulb size={14} /> View Ideal Answer</summary>
                  <p>{evaluation?.idealAnswer || currentQ.idealAnswer}</p>
                </details>
              )}

              <div className="feedback-nav">
                {currentIdx > 0 && (
                  <button className="btn btn-secondary btn-sm" onClick={() => { setEvaluation(null); setAnswer(''); setCurrentIdx(p => p - 1); }}>
                    <ChevronLeft size={16} /> Prev
                  </button>
                )}
                {currentIdx < session.questions.length - 1 ? (
                  <button className="btn btn-primary btn-sm" style={{ marginLeft: 'auto' }} onClick={goToNext}>
                    Next <ChevronRight size={16} />
                  </button>
                ) : (
                  <button className="btn btn-primary btn-sm" style={{ marginLeft: 'auto', background: 'var(--green)' }} onClick={handleFinish}>
                    <Flag size={14} /> Finish Interview
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="card feedback-placeholder">
              <div className="placeholder-inner">
                <Sparkles size={32} style={{ color: 'var(--text-3)' }} />
                <h3>AI Feedback</h3>
                <p>Submit your answer to receive instant AI-powered feedback and scoring.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function getScoreColor(score) {
  if (!score && score !== 0) return 'var(--text-3)';
  if (score >= 8) return 'var(--green)';
  if (score >= 5) return 'var(--yellow)';
  return 'var(--red)';
}
