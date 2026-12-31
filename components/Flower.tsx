import { useId } from "react";
const petal =
  "M-5 -6 C-16 -21 -19 -43 -6 -49 C6 -54 15 -45 13 -32 C12 -22 10 -15 5 -6Z";
export function Flower({ fraction }: { fraction: number }) {
  const id = useId();
  return (
    <g
      stroke="#282334"
      strokeWidth="1.7"
      strokeLinejoin="round"
      transform="rotate(11)"
    >
      <defs>
        <clipPath id={id}>
          <path d={petal} />
        </clipPath>
      </defs>
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={"rotate(" + 45 * i + ")"}>
          <path d={petal} fill="var(--petal-empty)" stroke="none" />
          <g clipPath={"url(#" + id + ")"}>
            <rect
              x="-20"
              y="-52"
              width="40"
              height="52"
              stroke="none"
              fill="var(--petal-full)"
              className="petal-fill"
              style={{
                transform:
                  "translateY(" +
                  52 * (1 - Math.min(1, Math.max(0, fraction * 8 - i))) +
                  "px)",
              }}
            />
          </g>
          <path d={petal} fill="none" />
        </g>
      ))}
      <circle r="16" fill="#FFD658" />
      <g fill="#282334" stroke="none">
        <ellipse cx="-4.75" cy="-2.5" rx="1.25" ry="2.5" />
        <ellipse cx="4.75" cy="-2.5" rx="1.25" ry="2.5" />
      </g>
      <path d="M-5 4 C-3 8 3 8 5 4" strokeLinecap="round" fill="none" />
    </g>
  );
}
export function Plant({ fraction }: { fraction: number }) {
  return (
    <g
      stroke="#282334"
      fill="var(--leaf)"
      strokeWidth="2.2"
      strokeLinejoin="round"
    >
      <path d="M0 14 C-14 42 7 63 0 118" fill="none" strokeWidth="3.2" />
      <path d="M0 93 C-32 91 -65 78 -72 46 C-31 43 -7 64 0 93Z M-1 75 C16 44 40 37 65 40 C56 70 25 80 -1 75Z" />
      <path
        d="M-2 91 Q-32 68 -55 57 M0 74 Q26 57 48 49"
        fill="none"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <g transform="scale(1.06)">
        <Flower fraction={fraction} />
      </g>
    </g>
  );
}
export function Spark({ x, y, r = 1 }: { x: number; y: number; r?: number }) {
  return (
    <path
      transform={"translate(" + x + " " + y + ") scale(" + r + ")"}
      fill="currentColor"
      stroke="none"
      d="M0 -12Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12"
    />
  );
}
