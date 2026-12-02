// note content is HTML from the editor, so we only show a short plain text preview
export const getPreview = (html: string, maxLength = 120): string => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const text = (doc.body.textContent ?? '').trim();

  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength).trimEnd()}...`;
};
