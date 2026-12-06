/** "0812-3456" -> "628123456", "812..." -> "62812...", "+62..." -> "62..." */
export function normalizeWa(input: string): string {
  let d = input.replace(/\D/g, '');
  if (d.startsWith('0')) d = '62' + d.slice(1);
  else if (d.startsWith('8')) d = '62' + d;
  return d;
}

export const waLink = (phone: string, text: string) => `https://wa.me/${normalizeWa(phone)}?text=${encodeURIComponent(text)}`;
