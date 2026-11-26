/** "n*****@gmail.com" — enough to recognise your own address on screen (p9). */
export function maskEmail(email: string): string {
  const [local = "", domain = ""] = email.split("@");
  if (!domain) return email;
  return `${local.slice(0, 1)}*****@${domain}`;
}
