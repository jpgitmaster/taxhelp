/**
 * Joins first/last name parts with a space, skipping any that are null/undefined/empty
 * so it never renders the literal string "undefined undefined" for legacy records
 * missing one or both names.
 */
const formatFullName = (...parts: Array<string | null | undefined>): string =>
  parts.filter(Boolean).join(' ')

export default formatFullName
