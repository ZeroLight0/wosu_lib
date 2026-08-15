export function ErrorText({ message }: { message: string | null }) {
  if (!message) return null;
  return <p className="rounded-md bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2">{message}</p>;
}
