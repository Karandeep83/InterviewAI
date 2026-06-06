import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { aiAPI, interviewAPI } from '../services/api';
import { Briefcase, Code, Brain, Layers, Plus, X, Sparkles, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import './NewInterviewPage.css';

const SESSION_TYPES = [
  { value: 'technical', icon: Code, label: 'Technical', desc: 'Coding, algorithms, data structures' },
  { value: 'behavioral', icon: Brain, label: 'Behavioral', desc: 'Situational and STAR-based questions' },
  { value: 'system-design', icon: Layers, label: 'System Design', desc: 'Architecture and design patterns' },
  { value: 'mixed', icon: Sparkles, label: 'Mixed', desc: 'Combination of all types' },
];

const DIFFICULTIES = ['easy', 'medium', 'hard', 'mixed'];
const QUESTION_COUNTS = [3, 5, 7, 10];

const POPULAR_ROLES = ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Scientist', 'DevOps Engineer', 'Product Manager', 'Mobile Developer'];
const POPULAR_SKILLS = ['React', 'Node.js', 'Python', 'Java', 'TypeScript', 'SQL', 'AWS', 'Docker', 'MongoDB', 'GraphQL'];

export default function NewInterviewPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [form, setForm] = useState({
    title: '',
    jobRole: user?.targetRole || '',
    techStack: user?.skills || [],
    difficulty: 'mixed',
    sessionType: 'mixed',
    questionCount: 5,
  });

  const addSkill = (skill) => {
    if (skill && !form.techStack.includes(skill) && form.techStack.length < 8) {
      setForm(p => ({ ...p, techStack: [...p.techStack, skill] }));
    }
    setSkillInput('');
  };

  const removeSkill = (s) => setForm(p => ({ ...p, techStack: p.techStack.filter(x => x !== s) }));

  const handleStart = async () => {
    if (!form.jobRole.trim()) return toast.error('Please enter a job role.');
    setLoading(true);
    try {
      toast.loading('Generating your interview questions...', { id: 'gen' });
      const { data } = await aiAPI.generateQuestions({
        jobRole: form.jobRole,
        techStack: form.techStack,
        difficulty: form.difficulty,
        sessionType: form.sessionType,
        count: form.questionCount,
      });

      const sessionTitle = form.title || `${form.jobRole} Interview – ${new Date().toLocaleDateString()}`;
      const { data: sessionData } = await interviewAPI.create({
        title: sessionTitle,
        jobRole: form.jobRole,
        techStack: form.techStack,
        difficulty: form.difficulty,
        sessionType: form.sessionType,
        questions: data.questions,
        status: 'in-progress',
      });

      toast.dismiss('gen');
      toast.success('Interview session ready!');
      navigate(`/interview/${sessionData.session._id}`);
    } catch (err) {
      toast.dismiss('gen');
      toast.error(err.response?.data?.error || 'Failed to generate interview. Check your API key.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page new-interview-page animate-fadeIn">
      <div className="new-interview-header">
        <h1>Set Up Your Interview</h1>
        <p>Configure your mock interview session powered by AI</p>
      </div>

      <div className="new-interview-layout">
        <div className="setup-form">
          {/* Step 1: Role & Title */}
          <div className="setup-section card">
            <div className="section-title">
              <span className="section-num">1</span>
              <div>
                <h3>Role & Session</h3>
                <p>What position are you interviewing for?</p>
              </div>
            </div>

            <div className="section-body">
              <div className="input-group">
                <label className="input-label">Job Role *</label>
                <div style={{ position: 'relative' }}>
                  <Briefcase size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
                  <input className="input" style={{ paddingLeft: 38 }}
                    placeholder="e.g. Frontend Developer, Data Scientist"
                    value={form.jobRole}
                    onChange={e => setForm(p => ({ ...p, jobRole: e.target.value }))} />
                </div>
                <div className="quick-tags">
                  {POPULAR_ROLES.map(r => (
                    <button key={r} type="button" className={`quick-tag ${form.jobRole === r ? 'active' : ''}`}
                      onClick={() => setForm(p => ({ ...p, jobRole: r }))}>
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Session Title (optional)</label>
                <input className="input" placeholder="Auto-generated if left blank"
                  value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
              </div>
            </div>
          </div>

          {/* Step 2: Interview Type */}
          <div className="setup-section card">
            <div className="section-title">
              <span className="section-num">2</span>
              <div><h3>Interview Type</h3><p>Choose the focus of your session</p></div>
            </div>
            <div className="section-body">
              <div className="type-grid">
                {SESSION_TYPES.map(({ value, icon: Icon, label, desc }) => (
                  <button key={value} type="button"
                    className={`type-card ${form.sessionType === value ? 'active' : ''}`}
                    onClick={() => setForm(p => ({ ...p, sessionType: value }))}>
                    <div className="type-icon"><Icon size={20} /></div>
                    <span className="type-label">{label}</span>
                    <span className="type-desc">{desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Step 3: Config */}
          <div className="setup-section card">
            <div className="section-title">
              <span className="section-num">3</span>
              <div><h3>Configuration</h3><p>Difficulty, questions count, and tech stack</p></div>
            </div>
            <div className="section-body">
              <div className="config-row">
                <div className="input-group">
                  <label className="input-label">Difficulty</label>
                  <div className="pill-group">
                    {DIFFICULTIES.map(d => (
                      <button key={d} type="button" className={`pill ${form.difficulty === d ? 'active' : ''}`}
                        onClick={() => setForm(p => ({ ...p, difficulty: d }))}>
                        {d.charAt(0).toUpperCase() + d.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Number of Questions</label>
                  <div className="pill-group">
                    {QUESTION_COUNTS.map(n => (
                      <button key={n} type="button" className={`pill ${form.questionCount === n ? 'active' : ''}`}
                        onClick={() => setForm(p => ({ ...p, questionCount: n }))}>
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Tech Stack / Skills</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input className="input" placeholder="Add a skill and press Enter"
                    value={skillInput} onChange={e => setSkillInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill(skillInput))} />
                  <button type="button" className="btn btn-secondary" onClick={() => addSkill(skillInput)}>
                    <Plus size={16} />
                  </button>
                </div>
                <div className="quick-tags" style={{ marginTop: 8 }}>
                  {POPULAR_SKILLS.map(s => (
                    <button key={s} type="button" className={`quick-tag ${form.techStack.includes(s) ? 'active' : ''}`}
                      onClick={() => form.techStack.includes(s) ? removeSkill(s) : addSkill(s)}>
                      {s}
                    </button>
                  ))}
                </div>
                {form.techStack.length > 0 && (
                  <div className="skill-tags">
                    {form.techStack.map(s => (
                      <span key={s} className="skill-tag">
                        {s}
                        <button type="button" onClick={() => removeSkill(s)}><X size={12} /></button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <button className="btn btn-primary btn-lg start-interview-btn" onClick={handleStart} disabled={loading || !form.jobRole.trim()}>
            {loading ? (
              <><span className="spinner" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} />
              <span>Generating Questions...</span></>
            ) : (
              <><Sparkles size={18} /><span>Generate & Start Interview</span><ChevronRight size={18} /></>
            )}
          </button>
        </div>

        {/* Preview sidebar */}
        <div className="preview-sidebar">
          <div className="card preview-card">
            <h3>Session Preview</h3>
            <div className="preview-items">
              <div className="preview-item">
                <span className="preview-key">Role</span>
                <span className="preview-val">{form.jobRole || '—'}</span>
              </div>
              <div className="preview-item">
                <span className="preview-key">Type</span>
                <span className="preview-val">{form.sessionType}</span>
              </div>
              <div className="preview-item">
                <span className="preview-key">Difficulty</span>
                <span className="preview-val">{form.difficulty}</span>
              </div>
              <div className="preview-item">
                <span className="preview-key">Questions</span>
                <span className="preview-val">{form.questionCount}</span>
              </div>
              {form.techStack.length > 0 && (
                <div className="preview-item">
                  <span className="preview-key">Stack</span>
                  <span className="preview-val">{form.techStack.slice(0, 3).join(', ')}{form.techStack.length > 3 ? `... +${form.techStack.length - 3}` : ''}</span>
                </div>
              )}
            </div>
            <div className="ai-note">
              <Sparkles size={14} />
              <span>Questions are generated by Claude AI and tailored to your specifications.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
