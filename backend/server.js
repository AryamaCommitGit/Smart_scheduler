const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const dotenv = require('dotenv');
const { SarvamAIClient } = require('sarvamai');
const authRoutes = require('./routes/authRoutes');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = 5000;
const client = new SarvamAIClient({
  apiSubscriptionKey: process.env.SARVAM_API_KEY || process.env.HUGGING_FACE_API_KEY,
});

app.use(cors());
app.use(bodyParser.json());
app.use(cors({
  origin: 'http://localhost:8080', // Allow requests from the frontend
  credentials: true,
}));

app.use('/api', authRoutes);

function filterSetupInstructions(response) {
  const unwantedPhrases = [
    'installation', 'setup', 'configuration', 'download', 'install',
    'step-by-step', 'guide', 'follow', 'please', 'note', 'steps',
    'absolutely', 'yes', 'certainly', 'additional tips',
    'practice and revision', 'good luck',
  ];

  return response
    .split('\n')
    .filter((line) => !unwantedPhrases.some((phrase) => line.toLowerCase().includes(phrase)))
    .join('\n');
}

function limitResponseToDays(response, maxDays) {
  const lines = response.split('\n').filter((line) => line.trim() !== '');
  const limited = [];
  let daysFound = 0;

  for (const line of lines) {
    if (/^Day\s*\d+/i.test(line)) daysFound += 1;
    if (daysFound > maxDays) break;
    limited.push(line);
  }

  return limited.join('\n');
}

function parseQuizQuestions(response) {
  const jsonText = String(response || '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const isObjectResponse = jsonText.indexOf('{') !== -1
    && (jsonText.indexOf('{') < jsonText.indexOf('[') || jsonText.indexOf('[') === -1);
  const start = jsonText.indexOf(isObjectResponse ? '{' : '[');
  const end = jsonText.lastIndexOf(isObjectResponse ? '}' : ']');

  if (start === -1 || end === -1) {
    throw new Error('The AI did not return a JSON quiz array.');
  }

  const parsed = JSON.parse(jsonText.slice(start, end + 1));
  const questions = Array.isArray(parsed) ? parsed : parsed.questions;
  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error('The AI returned no quiz questions.');
  }

  return questions
    .map((question) => {
      if (typeof question.question !== 'string' || !Array.isArray(question.options)) return null;

      const options = question.options.map((option) => String(option).trim()).filter(Boolean);
      const answer = options.find((option) =>
        option.toLowerCase() === String(question.correctAnswer || '').trim().toLowerCase()
      );

      return options.length === 4 && answer
        ? { question: question.question.trim(), options, correctAnswer: answer }
        : null;
    })
    .filter(Boolean)
    .slice(0, 5);
}

app.post('/api/generate-response', async (req, res) => {
  const { prompt, maxDays = 45 } = req.body;

  if (!prompt?.trim()) {
    return res.status(400).json({ response: 'Prompt is required.' });
  }

  try {
    const data = await client.chat.completions({
      model: 'sarvam-105b',
      messages: [
        {
          role: 'system',
          content: 'Create a concise, well-formatted learning roadmap. Respect the requested duration. Use only this format for every day: "Day N: short focus title" on its own line, followed by one or two short bullet lines. Each bullet must explain that day\'s content in 12 words or fewer. Do not include an introduction, conclusion, setup instructions, or extra advice.',
        },
        { role: 'user', content: prompt.trim() },
      ],
      max_tokens: 1800,
      reasoning_effort: null,
    });
    const aiResponse = data.choices?.[0]?.message?.content || 'No response generated.';
    const cleanedResponse = limitResponseToDays(filterSetupInstructions(aiResponse), maxDays);

    res.json({ response: cleanedResponse });
  } catch (error) {
    console.error('Error generating response:', error);
    res.status(500).json({ response: 'Error generating response. Please try again later.' });
  }
});

app.post('/api/generate-quiz', async (req, res) => {
  const { topic, roadmap } = req.body;

  if (!topic?.trim() || !roadmap?.trim()) {
    return res.status(400).json({ message: 'Topic and roadmap are required.' });
  }

  const quizPrompt = `Create exactly 5 concise multiple-choice questions for the selected learning topic using only the concepts covered by this roadmap. Return only valid JSON, without markdown or explanation. Return either a JSON array or {"questions": [...]} where every item exactly has: {"question":"...","options":["...","...","...","..."],"correctAnswer":"one option exactly"}. All four options must be distinct and the correctAnswer must exactly equal one option.\n\nSelected topic: ${topic.trim()}\n\nRoadmap:\n${roadmap.trim()}`;

  try {
    const data = await client.chat.completions({
      model: 'sarvam-105b',
      messages: [{ role: 'user', content: quizPrompt }],
      max_tokens: 1400,
      reasoning_effort: null,
    });
    const aiResponse = data.choices?.[0]?.message?.content || '';
    const questions = parseQuizQuestions(aiResponse);

    if (questions.length === 0) {
      throw new Error('No valid quiz questions were returned.');
    }

    res.json({ questions });
  } catch (error) {
    console.error('Error generating quiz:', error);
    res.status(500).json({ message: error.message || 'Error generating quiz questions. Please try again later.' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
