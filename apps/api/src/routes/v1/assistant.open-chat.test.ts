import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test';

mock.module('../../lib/auth.js', () => ({ resolveUserAndAccount: async (header: string) => header ? { userId: 'acme-agent', accountId: 'acme-account' } : null }));
process.env['SUPABASE_URL'] ??= 'http://localhost:54321';
process.env['SUPABASE_SERVICE_ROLE_KEY'] ??= 'synthetic-service-role-key';
const { assistant } = await import('./assistant');

const TICKET_FLAG = 'FEATURE_FLAG_ENABLE_TICKET_ASSISTANT';
const OPEN_CHAT_FLAG = 'FEATURE_FLAG_ENABLE_ASSISTANT_OPEN_CHAT';
const NAMES = [TICKET_FLAG, OPEN_CHAT_FLAG, 'TEXT_PROVIDER', 'OLLAMA_MODEL'] as const;
const saved = Object.fromEntries(NAMES.map((name) => [name, process.env[name]]));

function setFlags(ticket: boolean, openChat: boolean) {
  process.env[TICKET_FLAG] = String(ticket);
  process.env[OPEN_CHAT_FLAG] = String(openChat);
}
const post = (body: unknown, auth = true) => assistant.request('/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', ...(auth ? { Authorization: 'Bearer synthetic' } : {}) },
  body: JSON.stringify(body),
});
const question = { messages: [{ role: 'user', content: 'What does our knowledge say about refunds?' }] };

beforeEach(() => setFlags(true, true));
afterEach(() => {
  for (const name of NAMES) {
    const value = saved[name];
    if (value === undefined) delete process.env[name]; else process.env[name] = value;
  }
});

describe('POST /v1/assistant, the chat without a selected ticket', () => {
  it('does not exist while the open chat flag is off, with or without the ticket assistant on', async () => {
    setFlags(true, false);
    expect((await post(question)).status).toBe(404);
    setFlags(false, false);
    expect((await post(question)).status).toBe(404);
  });

  it('needs the ticket assistant on as well, even with the open chat flag on', async () => {
    setFlags(false, true);
    expect((await post(question)).status).toBe(404);
  });

  it('answers nothing without a session', async () => {
    expect((await post(question, false)).status).toBe(401);
  });

  it('reaches the assistant once both flags are on, and refuses a malformed question', async () => {
    expect((await post({ messages: [] })).status).toBe(400);
    expect((await post({ messages: [{ role: 'assistant', content: 'Last message is not the person' }] })).status).toBe(400);
  });
});

describe('GET /v1/assistant/model', () => {
  it('does not depend on the open chat flag', async () => {
    setFlags(true, false);
    process.env['TEXT_PROVIDER'] = 'ollama';
    process.env['OLLAMA_MODEL'] = 'acme-local:1b';
    const response = await assistant.request('/model', { headers: { Authorization: 'Bearer synthetic' } });
    expect(response.status).toBe(200);
  });
});
