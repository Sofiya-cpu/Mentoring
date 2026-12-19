/** Unique entity name, safe for parallel workers: `<prefix>-<timestamp>-<random5>`. */
export const uniqueName = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

/** Word rendered as <strong> in the body produced by `issueData()`. */
export const issueBoldText = 'bold';

/** Title + markdown body for a new issue. */
export const issueData = (prefix = 'issue') => ({
  title: uniqueName(prefix),
  body: `Body of ${prefix}: **${issueBoldText}** text`,
});
