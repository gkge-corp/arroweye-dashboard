/** "ng, gh ke" -> ["NG", "GH", "KE"]; the API expects ISO alpha-2 codes. */
export const parseCountries = (value: string) =>
  value
    .split(/[\s,]+/)
    .map((code) => code.trim().toUpperCase())
    .filter(Boolean);
