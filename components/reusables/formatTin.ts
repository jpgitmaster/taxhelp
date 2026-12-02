/**
 * TIN is stored as 9 raw digits. Format it as XXX-XXX-XXX for display.
 * Safe no-op fallback if the value isn't exactly 9 digits (e.g. already
 * formatted, or malformed), so it never garbles unexpected input.
 */
const formatTinDisplay = (tin?: string | null): string => {
  if (!tin) return ''
  const digits = tin.replace(/\D/g, '')
  if (digits.length !== 9) return tin
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 9)}`
}

export default formatTinDisplay
