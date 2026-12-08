export function integer(value: string, label: string, min: number, max: number): number {
  const n = Number(value)
  if (!value.trim() || !Number.isSafeInteger(n) || n < min || n > max) {
    throw new Error(label + ' must be a whole number from ' + min + ' to ' + max + '.')
  }
  return n
}
