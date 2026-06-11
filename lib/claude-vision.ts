const OCR_API_KEY = process.env.EXPO_PUBLIC_OCR_SPACE_KEY ?? '';

export interface CardIdentification {
  name: string;
  setName: string;
  collectorNumber: string;
}

export async function identifyCardFromBase64(base64Image: string): Promise<CardIdentification | null> {
  const formData = new FormData();
  formData.append('apikey', OCR_API_KEY);
  formData.append('base64Image', `data:image/jpeg;base64,${base64Image}`);
  formData.append('language', 'eng');
  formData.append('isOverlayRequired', 'false');
  formData.append('OCREngine', '2');
  formData.append('scale', 'true');
  formData.append('isTable', 'false');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  let response: Response;
  try {
    response = await fetch('https://api.ocr.space/parse/image', {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });
  } catch (e: any) {
    clearTimeout(timeout);
    if (e?.name === 'AbortError') throw new Error('Timeout: OCR demorou mais de 15s');
    throw e;
  }
  clearTimeout(timeout);

  const data = await response.json();

  if (!response.ok) {
    const msg = data?.ErrorMessage?.[0] ?? data?.ParsedResults?.[0]?.ErrorMessage ?? response.status;
    throw new Error(`OCR error: ${msg}`);
  }

  if (data.IsErroredOnProcessing || !data.ParsedResults?.length) {
    return null;
  }

  const text: string = data.ParsedResults[0].ParsedText ?? '';
  return parseCardText(text);
}

function parseCardText(text: string): CardIdentification | null {
  const lines = text
    .split(/[\r\n]+/)
    .map(l => l.trim())
    .filter(l => l.length > 1);

  if (lines.length === 0) return null;

  // Collector number: pattern like 025/198 or SV001/SV122
  const numberMatch = text.match(/\b([A-Z]{0,4}\d{1,4})\s*\/\s*([A-Z]{0,4}\d{1,4})\b/);
  const collectorNumber = numberMatch ? numberMatch[0].replace(/\s/g, '') : '';

  // Card name: first line that looks like a name (not HP, not a number, not type)
  const skipWords = /^(HP|hitpoints|stage|basic|evolves|weakness|resistance|retreat|trainer|energy|item|supporter|stadium|\d)/i;
  const nameLine = lines.find(l => !skipWords.test(l) && l.length > 2 && l.length < 50);
  const name = nameLine ? cleanName(nameLine) : '';

  if (!name) return null;

  return { name, setName: '', collectorNumber };
}

function cleanName(raw: string): string {
  // Remove HP values, special chars at edges, extra spaces
  return raw
    .replace(/\s*HP\s*\d+/gi, '')
    .replace(/[^a-zA-ZÀ-ÿ0-9\s\-'éèê]/g, '')
    .trim();
}
