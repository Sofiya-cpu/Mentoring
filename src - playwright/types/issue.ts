/** Request bodies and response shapes for Gitea issues API (only the fields tests use). */

export type CreateIssueOptions = {
  title: string;
  body?: string;
  labels?: number[];
  milestone?: number;
  assignees?: string[];
};

export type EditIssueOptions = {
  title?: string;
  body?: string;
  state?: "open" | "closed";
  /** 0 removes the milestone. */
  milestone?: number;
  assignees?: string[];
};

export type CreateLabelOptions = {
  name: string;
  /** "#rrggbb" */
  color: string;
  description?: string;
};

export type CreateMilestoneOptions = {
  title: string;
  description?: string;
  /** ISO date */
  due_on?: string;
};

export type Label = { id: number; name: string; color: string };
export type Milestone = { id: number; title: string };

export type Issue = {
  id: number;
  number: number;
  title: string;
  body: string;
  state: "open" | "closed";
  labels: Label[];
  milestone: Milestone | null;
  assignees: { login: string }[] | null;
};

export type IssueComment = { id: number; body: string };

/** Repo created by the `repo` fixture. */
export type RepoInfo = { owner: string; name: string; fullName: string };
/** Issue created by issue fixtures (`index` — number in the repo, `id` — global id). */
export type IssueInfo = { owner: string; repo: string; index: number; id: number; title: string; body: string };
