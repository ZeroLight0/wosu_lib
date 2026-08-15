import "dotenv/config";

function requireEnv(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 4000),
  jwtSecret: requireEnv("JWT_SECRET", "dev-secret-change-me"),
  loanPeriodDays: Number(process.env.LOAN_PERIOD_DAYS ?? 14),
  finePerDay: Number(process.env.FINE_PER_DAY ?? 0.5),
  borrowLimit: Number(process.env.BORROW_LIMIT ?? 3),
};
