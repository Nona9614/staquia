/** The HTML of a token: the text escaped, so the text content of a highlighted sample is always the original code. */
export const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** A token of a kind (its CSS class: `keyword`, `type`, `string`...). */
export const span = (kind: string, text: string) => `<span class="${kind}">${escapeHtml(text)}</span>`;
