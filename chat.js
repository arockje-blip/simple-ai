const API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const DEFAULT_MODEL = 'openai/gpt-oss-120b';
const OPENROUTER_TITLE = 'Simple AI Chat';
const OPENROUTER_REFERER = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : 'https://example.vercel.app';

const MODE_SETTINGS = {
  fast: { model: 'openai/gpt-4.1-mini', max_tokens: 350, timeout: 25 },
  balanced: { model: 'openai/gpt-4o-mini', max_tokens: 700, timeout: 40 },
  deep: { model: DEFAULT_MODEL, max_tokens: 1200, timeout: 60 },
};

function sendJson(res, status, payload) {
  res.status(status).json(payload);
}

function parseBody(req) {
  if (req.body) {
    return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  }

  return {};
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return sendJson(res, 500, { error: 'Missing OPENROUTER_API_KEY environment variable.' });
  }

  const body = parseBody(req);
  const messages = Array.isArray(body.messages) ? body.messages : [];
  const selectedMode = MODE_SETTINGS[body.mode] ? body.mode : 'balanced';
  const modeSettings = MODE_SETTINGS[selectedMode];

  if (!messages.length) {
    return sendJson(res, 400, { error: 'No messages provided' });
  }

  try {
    const systemMessages = messages.filter((message) => message.role === 'system');
    const apiMessages = messages.filter((message) => message.role === 'user' || message.role === 'assistant');

    const openrouterMessages = systemMessages.length
      ? [
          {
            role: 'system',
            content: systemMessages.map((message) => message.content || '').join('\n\n'),
          },
          ...apiMessages.map((message) => ({ role: message.role, content: message.content || '' })),
        ]
      : apiMessages.map((message) => ({ role: message.role, content: message.content || '' }));

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': OPENROUTER_REFERER,
        'X-Title': OPENROUTER_TITLE,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: modeSettings.model,
        messages: openrouterMessages,
        max_tokens: modeSettings.max_tokens,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'OpenRouter request failed');
    }

    const replyText = data.choices?.[0]?.message?.content || '';

    return sendJson(res, 200, {
      reply: replyText,
      mode: selectedMode,
      model: modeSettings.model,
    });
  } catch (error) {
    return sendJson(res, 502, { error: error.message || 'Request failed' });
  }
};
