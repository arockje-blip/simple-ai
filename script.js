const chatEl = document.getElementById('chat');
const inputEl = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const modeEl = document.getElementById('modeSelect');
const apiKeyEl = document.getElementById('apiKeyInput');

const apiUrlEl = document.getElementById('apiUrlInput');
const DEFAULT_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
let API_URL = localStorage.getItem('apiUrl') || DEFAULT_API_URL;
const OPENROUTER_TITLE = 'Simple AI Chat';
const OPENROUTER_REFERER = window.location.origin || 'https://example.com';
const DEFAULT_API_KEY = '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';

const MODE_SETTINGS = {
  fast: { model: 'openai/gpt-4.1-mini', max_tokens: 350 },
  balanced: { model: 'openai/gpt-4o-mini', max_tokens: 700 },
  deep: { model: 'openai/gpt-oss-120b', max_tokens: 1200 },
};

let history = [];

apiKeyEl.value = DEFAULT_API_KEY;
if (apiUrlEl) {
  apiUrlEl.value = localStorage.getItem('apiUrl') || '';
  apiUrlEl.addEventListener('change', () => {
    const v = (apiUrlEl.value || '').trim();
    if (v) {
      localStorage.setItem('apiUrl', v);
      API_URL = v;
      addMessage('Custom API URL saved.', 'ai');
    } else {
      localStorage.removeItem('apiUrl');
      API_URL = DEFAULT_API_URL;
      addMessage('Custom API URL cleared; using default.', 'ai');
    }
  });
}

function addMessage(text, sender, options = {}) {
  const wrapper = document.createElement('div');
  wrapper.className = 'msg-wrapper ' + sender;

  const div = document.createElement('div');
  div.className = 'msg ' + sender;
  div.textContent = text;
  wrapper.appendChild(div);

  if (sender === 'ai' && options.searchQuery) {
    const link = document.createElement('a');
    link.className = 'search-link';
    link.href = `https://www.google.com/search?q=${encodeURIComponent(options.searchQuery)}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Search Google';
    wrapper.appendChild(link);
  }

  chatEl.appendChild(wrapper);
  chatEl.scrollTop = chatEl.scrollHeight;
  return wrapper;
}

function showTyping() {
  const div = document.createElement('div');
  div.className = 'typing';
  div.id = 'typingIndicator';
  div.innerHTML = '<span></span><span></span><span></span>';
  chatEl.appendChild(div);
  chatEl.scrollTop = chatEl.scrollHeight;
}

function hideTyping() {
  const el = document.getElementById('typingIndicator');
  if (el) el.remove();
}

async function sendMessage() {
  const text = inputEl.value.trim();
  if (!text) return;

  const apiKey = (apiKeyEl.value || DEFAULT_API_KEY).trim();
  if (!apiKey) {
    addMessage('Please enter your OpenRouter API key first.', 'ai');
    return;
  }

  const mode = modeEl.value;
  const modeSettings = MODE_SETTINGS[mode] || MODE_SETTINGS.balanced;

  addMessage(text, 'user');
  history.push({ role: 'user', content: text });
  inputEl.value = '';
  sendBtn.disabled = true;
  showTyping();

  try {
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
        messages: history,
        max_tokens: modeSettings.max_tokens,
      }),
    });

    const data = await response.json().catch(() => ({}));
    hideTyping();

    if (!response.ok) {
      throw new Error(data.error?.message || `Request failed (${response.status})`);
    }

    const reply = data.choices?.[0]?.message?.content || '(no response)';
    addMessage(reply, 'ai', { searchQuery: text });
    history.push({ role: 'assistant', content: reply });
  } catch (err) {
    hideTyping();
    addMessage('Error: ' + err.message, 'ai');
  } finally {
    sendBtn.disabled = false;
    inputEl.focus();
  }
}

inputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') sendMessage();
});

addMessage('Vanakkam AJ! Enter your OpenRouter API key and ask me anything.', 'ai');
