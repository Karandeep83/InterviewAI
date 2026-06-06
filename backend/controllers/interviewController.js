const InterviewSession = require('../models/InterviewSession');
const User = require('../models/User');

// @desc    Create new interview session
// @route   POST /api/interviews
// @access  Private
exports.createSession = async (req, res) => {
  try {
    const { title, jobRole, techStack, difficulty, sessionType, questions } = req.body;

    const session = await InterviewSession.create({
      user: req.user.id,
      title,
      jobRole,
      techStack: techStack || [],
      difficulty: difficulty || 'mixed',
      sessionType: sessionType || 'mixed',
      questions: questions || [],
      status: 'pending',
      startedAt: new Date()
    });

    res.status(201).json({ success: true, session });
  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({ error: 'Failed to create interview session.' });
  }
};

// @desc    Get all sessions for current user
// @route   GET /api/interviews
// @access  Private
exports.getSessions = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, jobRole } = req.query;

    const filter = { user: req.user.id };
    if (status) filter.status = status;
    if (jobRole) filter.jobRole = new RegExp(jobRole, 'i');

    const total = await InterviewSession.countDocuments(filter);
    const sessions = await InterviewSession.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-questions.aiFeedback -questions.idealAnswer');

    res.json({
      success: true,
      sessions,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sessions.' });
  }
};

// @desc    Get single session
// @route   GET /api/interviews/:id
// @access  Private
exports.getSession = async (req, res) => {
  try {
    const session = await InterviewSession.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found.' });
    }

    res.json({ success: true, session });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch session.' });
  }
};

// @desc    Update session (submit answer, complete, etc.)
// @route   PUT /api/interviews/:id
// @access  Private
exports.updateSession = async (req, res) => {
  try {
    const session = await InterviewSession.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found.' });
    }

    const updates = req.body;

    // Update question answer if provided
    if (updates.questionIndex !== undefined && updates.userAnswer !== undefined) {
      const q = session.questions[updates.questionIndex];
      if (q) {
        q.userAnswer = updates.userAnswer;
        q.answered = true;
        if (updates.aiFeedback) q.aiFeedback = updates.aiFeedback;
        if (updates.score !== undefined) q.score = updates.score;
        if (updates.timeSpent) q.timeSpent = updates.timeSpent;
        if (updates.idealAnswer) q.idealAnswer = updates.idealAnswer;
      }
    }

    // Update session status
    if (updates.status) session.status = updates.status;
    if (updates.aiFeedbackSummary) session.aiFeedbackSummary = updates.aiFeedbackSummary;
    if (updates.strengths) session.strengths = updates.strengths;
    if (updates.improvements) session.improvements = updates.improvements;
    if (updates.totalTime) session.totalTime = updates.totalTime;

    if (updates.status === 'completed') {
      session.completedAt = new Date();
      
      // Update user stats
      await User.findByIdAndUpdate(req.user.id, {
        $inc: {
          'stats.totalSessions': 1,
          'stats.totalQuestions': session.questions.filter(q => q.answered).length
        },
        $set: { 'stats.lastActivity': new Date() }
      });
    }

    await session.save();
    res.json({ success: true, session });
  } catch (error) {
    console.error('Update session error:', error);
    res.status(500).json({ error: 'Failed to update session.' });
  }
};

// @desc    Delete session
// @route   DELETE /api/interviews/:id
// @access  Private
exports.deleteSession = async (req, res) => {
  try {
    const session = await InterviewSession.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found.' });
    }

    res.json({ success: true, message: 'Session deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete session.' });
  }
};

// @desc    Get user stats
// @route   GET /api/interviews/stats/overview
// @access  Private
exports.getStats = async (req, res) => {
  try {
    const sessions = await InterviewSession.find({
      user: req.user.id,
      status: 'completed'
    });

    const totalSessions = sessions.length;
    const avgScore = totalSessions > 0
      ? Math.round(sessions.reduce((acc, s) => acc + s.overallScore, 0) / totalSessions)
      : 0;

    const byRole = {};
    sessions.forEach(s => {
      if (!byRole[s.jobRole]) byRole[s.jobRole] = { count: 0, totalScore: 0 };
      byRole[s.jobRole].count++;
      byRole[s.jobRole].totalScore += s.overallScore;
    });

    const recentSessions = sessions
      .sort((a, b) => b.completedAt - a.completedAt)
      .slice(0, 5)
      .map(s => ({
        id: s._id,
        title: s.title,
        jobRole: s.jobRole,
        score: s.overallScore,
        date: s.completedAt,
        questionsAnswered: s.questions.filter(q => q.answered).length
      }));

    res.json({
      success: true,
      stats: {
        totalSessions,
        avgScore,
        byRole,
        recentSessions
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats.' });
  }
};
