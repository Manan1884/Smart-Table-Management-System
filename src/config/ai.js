const { env } = require('./env');
const AppError = require('../utils/AppError');

function assertConfigured() {
  if (!env.aiApiKey) {
    throw new AppError('AI is not configured; set AI_API_KEY to enable this endpoint', 503, 'AI_PROVIDER_UNAVAILABLE');
  }
}

async function createCompletion(messages) {
  assertConfigured();
  let response;
  try {
    response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.aiApiKey}`, 'content-type': 'application/json' },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({ model: env.aiModel, temperature: 0.2, messages })
    });
  } catch (error) {
    throw new AppError('AI provider could not be reached', 502, 'AI_PROVIDER_ERROR', [
      { field: 'provider', message: error.message }
    ]);
  }
  if (!response.ok) {
    const detail = await response.text();
    throw new AppError(`AI provider request failed with status ${response.status}`, 502, 'AI_PROVIDER_ERROR', [
      { field: 'provider', message: detail.slice(0, 500) }
    ]);
  }
  const result = await response.json();
  const answer = result.choices?.[0]?.message?.content?.trim();
  if (!answer) throw new AppError('AI provider returned no answer', 502, 'AI_PROVIDER_ERROR');
  return answer;
}

module.exports = { assertConfigured, createCompletion };
