/** Where an item comes from and what its review found, from its tags (articles) or its evidence (learnings). */
export function knowledgeOrigin(snapshot: { tags?: string[] | null; evidence?: { kind?: string; reasons?: string[]; sourceMessageId?: string } | null }) {
  const tags = snapshot.tags ?? [];
  const evidence = snapshot.evidence ?? {};
  const fromEmail = evidence.sourceMessageId || tags.some(tag => tag.startsWith('source-message:'));
  const fromFirstReview = evidence.kind === 'theme' || evidence.kind === 'business_profile';
  return {
    origin: fromEmail ? 'email' as const : fromFirstReview ? 'first_review' as const : null,
    reasons: evidence.reasons ?? tags.filter(tag => tag.startsWith('review:')).map(tag => tag.slice(7)),
  };
}
