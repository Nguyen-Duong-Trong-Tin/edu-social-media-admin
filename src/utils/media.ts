// Stored as a JSON list or separated by commas. Anything that is not a web address cannot be shown
export const parseMedia = (text: string | null | undefined): string[] => {
  const trimmed = text?.trim();
  if (!trimmed) return [];
  let urls: unknown[] = trimmed.split(/[,;|\n]/);
  if (trimmed.startsWith('[')) {
    try {
      urls = JSON.parse(trimmed) as unknown[];
    } catch {
      // Not JSON after all
    }
  }
  return urls.map((url) => String(url).trim()).filter((url) => /^https?:\/\//i.test(url));
};
