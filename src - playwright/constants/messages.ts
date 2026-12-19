export const successMessages = {
  successfulRegistration: "Account was successfully created. Welcome!",
};

export const registrationErrors = {
  passwordMismatch: "The passwords do not match.",
  passwordLength: "Password length cannot be less than 8 characters.",
  usernameTaken: "The username is already taken.",
  emailAlreadyUsed: "The email address is already used.",
  incorrectUsername: /Username can only contain/,
};

export const issueMessages = {
  noResults: "No results",
  /** HTML5 `required` validation message in Chromium. */
  requiredField: "Please fill out this field.",
  emptyTitle: "Title cannot be empty.",
  deleteCommentConfirm: "Are you sure you want to delete this comment?",
  deleteIssueModalTitle: "Delete this issue?",
  deleteIssueModalText:
    "Do you really want to delete this issue? (This will permanently remove all content. Consider closing it instead, if you intend to keep it archived)",
  edited: "• edited",
  signInToComment: "Sign in to join this conversation.",
  stateOpen: "Open",
  stateClosed: "Closed",
};

/** Timeline events on the issue page (`<user> <event text>`). */
export const issueEvents = {
  closed: "closed this issue",
  reopened: "reopened this issue",
  selfAssigned: "self-assigned this",
  titleChanged: (from: string, to: string) => `changed title from ${from} to ${to}`,
  labelAdded: (label: string) => `added the ${label} label`,
  milestoneAdded: (milestone: string) => `added this to the ${milestone} milestone`,
};

/** Error texts in Gitea API 422 responses for issues. */
export const issueApiErrors = {
  titleRequired: "[Title]: Required",
  bodyRequired: "[Body]: Required",
};
