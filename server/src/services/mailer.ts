/**
 * Stub email provider. No real email integration was requested (PRD section 12.3
 * scopes payment/email integrations down for the demo), so this just logs — swap
 * the body of `sendMail` for a real provider (SES, Postmark, etc.) later.
 */
export async function sendMail(to: string, subject: string, body: string) {
  console.log(`[mailer stub] To: ${to} | Subject: ${subject}\n${body}`);
}

export function passwordResetEmailBody(token: string) {
  return `Use this token to reset your password: ${token}\nThis token expires in 1 hour.`;
}
