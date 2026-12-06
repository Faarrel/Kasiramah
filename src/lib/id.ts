export const uid = () => crypto.randomUUID();

/** 8 uppercase hex characters, e.g. "CFE9DE51". */
export function orderId(): string {
  const b = crypto.getRandomValues(new Uint8Array(4));
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('').toUpperCase();
}
