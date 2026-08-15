export function SuccessText({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400 text-sm px-3.5 py-2.5">
      {message}
    </p>
  );
}
