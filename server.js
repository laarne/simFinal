const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

// =====================
// READ STUDENTS DATA
// =====================
function readStudents() {
  try {
    const filePath = path.join(__dirname, 'data', 'students.json');
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to read students.json:', err);
    return [];
  }
}

// =====================
// CHAT ENDPOINT (DeepSeek)
// =====================



app.post('/chat', async (req, res) => {
  const userMessage = req.body?.message;
  if (!userMessage) {
    return res.status(400).json({ error: 'Message is required.' });
  }

  const GROQ_API_KEY = process.env.GROQ_API_KEY;
  if (!GROQ_API_KEY) {
    return res.status(500).json({ error: 'GROQ_API_KEY not set.' });
  }

  const students = readStudents();
  const datasetJson = JSON.stringify(students);
  const MAX_CHARS = 12000;
  const datasetForPrompt =
    datasetJson.length > MAX_CHARS
      ? datasetJson.slice(0, MAX_CHARS) + '... (truncated)'
      : datasetJson;

  const systemPrompt = `You are a school data assistant.
Answer ONLY using the dataset provided.
If the answer is not in the data, reply: "I don't have that information."
Be concise and accurate.`;

  const userPrompt = `Dataset:
${datasetForPrompt}

Question:
${userMessage}`;

  try {
    const groqUrl = 'https://api.groq.com/openai/v1/chat/completions';

    const response = await fetch(groqUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant', 
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 200,
        temperature: 0.3
      })
    });

    const bodyText = await response.text();

    if (!response.ok) {
      console.error('Groq error:', response.status, bodyText);
      return res.status(502).json({
        error: 'Groq inference failed',
        status: response.status,
        details: bodyText
      });
    }

    const data = JSON.parse(bodyText);
    const reply =
      data?.choices?.[0]?.message?.content || 'No response from model.';

    return res.json({ reply: String(reply).trim() });
  } catch (err) {
    console.error('Groq chat error:', err);
    return res.status(500).json({
      error: 'Chat failed.',
      details: err.message || String(err)
    });
  }
});

// ...existing code...
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log('GROQ_API_KEY present:', !!process.env.GROQ_API_KEY);
});


