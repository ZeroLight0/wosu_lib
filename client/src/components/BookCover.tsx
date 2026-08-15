import { callNumberFor, clothFor, wrapLines } from "../lib/bookCover";

interface BookCoverProps {
  title: string;
  author: string;
  category: string;
  id: number;
  coverImageUrl?: string | null;
  className?: string;
}

/**
 * Renders a real cover photo if the book has one, otherwise a generated
 * cover (see lib/bookCover.ts) so every title in the catalogue — seeded or
 * admin-added — looks intentional, never a blank tile.
 */
export function BookCover({ title, author, category, id, coverImageUrl, className }: BookCoverProps) {
  if (coverImageUrl) {
    return (
      <img
        src={coverImageUrl}
        alt={`Cover of ${title}`}
        className={`h-full w-full object-cover ${className ?? ""}`}
      />
    );
  }

  const cloth = clothFor(title, author);
  const callNumber = callNumberFor(category, author, id);
  const [callLine1, callLine2] = callNumber.split("\n");
  const titleLines = wrapLines(title, 14, 4);

  return (
    <svg
      viewBox="0 0 200 280"
      className={className}
      role="img"
      aria-label={`Cover of ${title} by ${author}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={`cover-shade-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      <rect width="200" height="280" fill={cloth.bg} />
      <rect width="200" height="280" fill={`url(#cover-shade-${id})`} />
      <rect x="10" y="10" width="180" height="260" fill="none" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="1" />

      <text
        x="100"
        y={96 - (titleLines.length - 1) * 11}
        textAnchor="middle"
        fill="#ffffff"
        fontFamily="'Inter', sans-serif"
        fontSize="15"
        fontWeight="800"
      >
        {titleLines.map((line, i) => (
          <tspan key={i} x="100" dy={i === 0 ? 0 : 22}>
            {line}
          </tspan>
        ))}
      </text>

      <text
        x="100"
        y={96 + titleLines.length * 14 + 14}
        textAnchor="middle"
        fill="#ffffff"
        fillOpacity="0.75"
        fontFamily="'Inter', sans-serif"
        fontSize="9"
        fontWeight="500"
        letterSpacing="1.5"
      >
        {author.toUpperCase()}
      </text>

      <rect x="68" y="234" width="64" height="30" rx="6" fill="#ffffff" fillOpacity="0.14" />
      <text x="100" y="246" textAnchor="middle" fill="#ffffff" fontFamily="'Inter', sans-serif" fontSize="9" fontWeight="600">
        {callLine1}
      </text>
      <text x="100" y="257" textAnchor="middle" fill="#ffffff" fillOpacity="0.85" fontFamily="'Inter', sans-serif" fontSize="9">
        {callLine2}
      </text>
    </svg>
  );
}
