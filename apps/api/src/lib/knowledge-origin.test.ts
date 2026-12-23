import { describe, expect, it } from 'bun:test';
import { knowledgeOrigin } from './knowledge-origin.js';

describe('knowledgeOrigin', () => {
  it('reads the source and the review reasons of an article from its tags', () => {
    expect(knowledgeOrigin({ tags: ['ai-draft', 'source-message:m1', 'review:unsupported_claim'] }))
      .toEqual({ origin: 'email', reasons: ['unsupported_claim'] });
  });

  it('reads them from the evidence of a learning', () => {
    expect(knowledgeOrigin({ evidence: { kind: 'policy', sourceMessageId: 'm1', reasons: ['business_context_conflict'] } }))
      .toEqual({ origin: 'email', reasons: ['business_context_conflict'] });
  });

  it('names the first review and leaves what a person wrote without source', () => {
    expect(knowledgeOrigin({ evidence: { kind: 'theme' } })).toEqual({ origin: 'first_review', reasons: [] });
    expect(knowledgeOrigin({ tags: ['type:article'] })).toEqual({ origin: null, reasons: [] });
  });
});
