// roadmapUtils.ts

const API_URL = 'http://localhost:5000/api/generate-response';

const readApiJson = async (response: Response) => {
  const responseText = await response.text();

  try {
    return JSON.parse(responseText);
  } catch {
    throw new Error(
      `The backend returned ${response.status} instead of JSON. Restart the backend on port 5000 so it loads the latest API routes.`,
    );
  }
};

// Generate a precise roadmap from Sarvam AI
export const generateRoadmap = async (prompt: string): Promise<string> => {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        maxDays: 45,
      })
    });

    const data = await readApiJson(response);
    if (!response.ok) {
      throw new Error(data.response || `API error: ${response.status}`);
    }
    const content = data.response || '';

    // Clean the AI response to make sure it displays well
    const cleaned = content
      .replace(/^[#*]+\s*/gm, '') // remove heading emphasis but keep list bullets
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .slice(0, 150) // include more lines if AI generates 10 full days
      .join('\n');

    return cleaned;
  } catch (error) {
    console.error('Error generating roadmap from AI:', error);
    throw error;
  }
};

// Extract topics from a roadmap
export const extractTopics = (roadmap: string): string[] => {
  const topics: string[] = [];

  const lines = roadmap.split('\n');

  for (const line of lines) {
    const dayMatch = line.match(/Day\s+\d+[:\-]\s*(.*)/i);
    if (dayMatch && dayMatch[1]) {
      topics.push(dayMatch[1].trim());
    }
  }

  return topics.slice(0, 10);
};


export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

export const generateQuizQuestions = async (
  topic: string,
  roadmap: string,
): Promise<QuizQuestion[]> => {
  const response = await fetch('http://localhost:5000/api/generate-quiz', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic, roadmap }),
  });

  const data = await readApiJson(response);
  if (!response.ok) {
    throw new Error(data.message || `API error: ${response.status}`);
  }

  return data.questions || [];
};
