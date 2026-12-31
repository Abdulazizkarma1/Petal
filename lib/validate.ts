export class InputError extends Error {}
export function required(value: unknown, label: string, max: number) {
  if (typeof value !== "string" || !value.trim())
    throw new InputError("Enter " + label + ".");
  if (value.trim().length > max)
    throw new InputError("Use at most " + max + " characters.");
  return value.trim();
}
export function uuid(value: unknown) {
  if (
    typeof value !== "string" ||
    !/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(value)
  )
    throw new InputError("Select a valid list or task.");
  return value;
}
export function password(value: unknown, creating: boolean) {
  if (typeof value !== "string" || !value)
    throw new InputError("Enter your password.");
  if (creating && value.length < 8)
    throw new InputError("Use at least 8 characters.");
  if (Buffer.byteLength(value) > 72)
    throw new InputError("Use a password of 72 bytes or fewer.");
  return value;
}
