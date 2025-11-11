export function truncateString(value: string, maxLength: number): string {
  const normalizedValue = value ?? '';
  if (!normalizedValue || typeof normalizedValue !== 'string') {
    return '';
  }

  const safeMaxLength = Number.isFinite(maxLength)
    ? Math.max(0, Math.floor(maxLength))
    : 0;

  if (safeMaxLength === 0) {
    return '';
  }

  if (normalizedValue.length <= safeMaxLength) {
    return normalizedValue;
  }

  const ellipsis = '…';

  if (safeMaxLength === 1) {
    return ellipsis;
  }

  const sliceLength = safeMaxLength - ellipsis.length;

  return `${normalizedValue.slice(0, Math.max(0, sliceLength))}${ellipsis}`;
}
