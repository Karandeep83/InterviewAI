const Anthropic = require('@anthropic-ai/sdk');
require("dotenv").config();
const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// @desc    Generate interview questions
// @route   POST /api/ai/generate-questions
// @access  Private
exports.generateQuestions = async (req, res) => {
  try {
    const { jobRole, techStack, difficulty, sessionType, count = 5 } = req.body;

    if (!jobRole) {
      return res.status(400).json({ error: 'Job role is required.' });
    }

    const techStackStr = techStack && techStack.length > 0
      ? `Tech stack: ${techStack.join(', ')}.`
      : '';

    const prompt = `You are an expert technical interviewer. Generate ${count} interview questions for a ${jobRole} position.

${techStackStr}
Difficulty: ${difficulty || 'mixed'} (mix of easy, medium, hard)
Session type: ${sessionType || 'mixed'} (technical, behavioral, or system design)

Return ONLY a valid JSON array with this exact structure, no markdown, no explanation:
[
  {
    "question": "the interview question",
    "category": "technical|behavioral|system-design|coding",
    "difficulty": "easy|medium|hard",
    "keywords": ["keyword1", "keyword2"],
    "hints": "brief hint for the interviewer"
  }
]`;

    const message = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }]
    });

    const responseText = message.content[0].text.trim();
    
    // Clean JSON if needed
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('Invalid AI response format');
    }

    const questions = JSON.parse(jsonMatch[0]);

    res.json({
      success: true,
      questions: questions.map((q, i) => ({
        ...q,
        id: `q_${Date.now()}_${i}`,
        answered: false,
        userAnswer: '',
        aiFeedback: '',
        score: 0
      }))
    });
  } catch (error) {
    console.error('Generate questions error:', error);
    if (error instanceof Anthropic.APIError) {
      return res.status(error.status || 500).json({ error: `AI API error: ${error.message}` });
    }
    res.status(500).json({ error: 'Failed to generate questions.' });
  }
};

// @desc    Evaluate user answer
// @route   POST /api/ai/evaluate-answer
// @access  Private
exports.evaluateAnswer = async (req, res) => {
  try {
    const { question, userAnswer, jobRole, category, difficulty } = req.body;

    if (!question || !userAnswer) {
      return res.status(400).json({ error: 'Question and answer are required.' });
    }

    if (userAnswer.trim().length < 10) {
      return res.status(400).json({ error: 'Answer is too short to evaluate.' });
    }

    const prompt = `You are an expert ${jobRole || 'software engineer'} interviewer evaluating a candidate's answer.

Question: "${question}"
Category: ${category || 'general'}
Difficulty: ${difficulty || 'medium'}

Candidate's Answer: "${userAnswer}"

Evaluate this answer and respond ONLY with valid JSON (no markdown, no explanation):
{
  "score": <number 0-10>,
  "feedback": "<2-3 sentence constructive feedback>",
  "strengths": ["<strength 1>", "<strength 2>"],
  "improvements": ["<improvement 1>", "<improvement 2>"],
  "idealAnswer": "<concise ideal answer in 3-5 sentences>",
  "missedKeyPoints": ["<key point missed 1>", "<key point missed 2>"]
}`;

    const message = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }]
    });

    const responseText = message.content[0].text.trim();
    
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Invalid AI response format');
    }

    const evaluation = JSON.parse(jsonMatch[0]);

    res.json({ success: true, evaluation });
  } catch (error) {
    console.error('Evaluate answer error:', error);
    if (error instanceof Anthropic.APIError) {
      return res.status(error.status || 500).json({ error: `AI API error: ${error.message}` });
    }
    res.status(500).json({ error: 'Failed to evaluate answer.' });
  }
};

// @desc    Generate session summary
// @route   POST /api/ai/session-summary
// @access  Private
exports.generateSummary = async (req, res) => {
  try {
    const { jobRole, questions, overallScore } = req.body;

    if (!questions || questions.length === 0) {
      return res.status(400).json({ error: 'Questions data is required.' });
    }

    const answeredQs = questions.filter(q => q.answered);
    const qaText = answeredQs.map((q, i) =>
      `Q${i + 1} (${q.category}, Score: ${q.score}/10): ${q.question}\nAnswer: ${q.userAnswer}`
    ).join('\n\n');

    const prompt = `You are a career coach providing feedback after a mock interview for a ${jobRole} position.

Overall Score: ${overallScore}/100
Questions Answered: ${answeredQs.length}

Interview Q&A:
${qaText}

Provide a comprehensive performance summary. Respond ONLY with valid JSON:
{
  "summary": "<2-3 paragraph overall assessment>",
  "topStrengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "topImprovements": ["<area 1>", "<area 2>", "<area 3>"],
  "studyTopics": ["<topic 1>", "<topic 2>", "<topic 3>"],
  "readinessLevel": "not-ready|needs-work|almost-ready|ready",
  "motivationalMessage": "<short encouraging message>"
}`;

    const message = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 1500,
      messages: [{ role: 'user', content: prompt }]
    });

    const responseText = message.content[0].text.trim();
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid AI response format');

    const summary = JSON.parse(jsonMatch[0]);
    res.json({ success: true, summary });
  } catch (error) {
    console.error('Generate summary error:', error);
    res.status(500).json({ error: 'Failed to generate summary.' });
  }
};

// @desc    AI Chat assistant
// @route   POST /api/ai/chat
// @access  Private
exports.chat = async (req, res) => {
  try {
    const { message, context, history = [] } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const systemPrompt = `You are an expert interview coach and career advisor specializing in technical interviews. 
You help candidates prepare for software engineering, data science, product management, and other tech roles.
${context ? `Current context: ${context}` : ''}
Be concise, practical, and encouraging. Keep responses under 300 words unless asked for more detail.`;

    const messages = [
      ...history.slice(-6).map(h => ({ role: h.role, content: h.content })),
      { role: 'user', content: message }
    ];

    const response = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 600,
      system: systemPrompt,
      messages
    });

    res.json({
      success: true,
      reply: response.content[0].text,
      usage: response.usage
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to get AI response.' });
  }
};

// @desc    Generate resume tips
// @route   POST /api/ai/resume-tips
// @access  Private
exports.getResumeTips = async (req, res) => {
  try {
    const { jobRole, skills, experienceLevel } = req.body;

    const prompt = `Give 5 specific resume tips for a ${experienceLevel || 'mid-level'} ${jobRole} with skills in ${skills?.join(', ') || 'general tech'}.

Respond ONLY with valid JSON:
{
  "tips": [
    {"title": "<tip title>", "description": "<actionable tip>", "priority": "high|medium|low"}
  ]
}`;

    const message = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 800,
      messages: [{ role: 'user', content: prompt }]
    });

    const responseText = message.content[0].text.trim();
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid AI response format');

    res.json({ success: true, ...JSON.parse(jsonMatch[0]) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate resume tips.' });
  }
};
