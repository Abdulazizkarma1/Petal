import { Plant, Spark } from "./Flower";
function Bee() {
  return (
    <g
      stroke="currentColor"
      strokeWidth="1.5"
      fill="none"
      strokeLinecap="round"
    >
      <path
        strokeDasharray="4 5"
        d="M-390 148 C-379 131 -319 120 -321 90 C-323 67 -352 87 -328 105 C-304 123 -242 97 -250 57 C-258 14 -297 45 -274 66 C-259 79 -239 76 -221 65"
      />
      <g transform="translate(-207 55) rotate(-24)" stroke="#282334">
        <ellipse cx="-.5" cy="-10.5" rx="4.5" ry="9.5" fill="white" />
        <ellipse cx="5.5" cy="-10.5" rx="5.5" ry="8.5" fill="white" />
        <ellipse cy="1.5" rx="14" ry="8.5" fill="#FFD658" strokeWidth="1.8" />
        <path
          d="M-6 -6 C-8 -3 -8 5 -6 8 M1 -6 C0 -4 0 6 1 8"
          strokeWidth="3.5"
        />
        <circle cx="9" r="1" fill="#282334" />
        <path d="M-14 2L-17 1" />
      </g>
    </g>
  );
}
function Coral() {
  return (
    <g
      transform="translate(-44 145) scale(.49) rotate(22)"
      stroke="#282334"
      strokeWidth="2.7"
    >
      <path fill="none" d="M0 75 C-9 31 2 22 0 0" />
      {Array.from({ length: 6 }, (_, i) => (
        <ellipse
          key={i}
          cy="-14"
          rx="11"
          ry="18"
          fill="#FF845E"
          transform={"rotate(" + 60 * i + ")"}
        />
      ))}
      <circle r="10" fill="#FFD658" />
    </g>
  );
}
export function Garden({ fraction = 0 }: { fraction?: number }) {
  return (
    <svg className="garden" viewBox="-402 0 402 164" aria-hidden>
      <path
        d="M-363 176C-355 165 -323 139 -279 136C-231 134 -206 158 -179 153C-111 142 -95 94 -33 101C-15 102 22 118 44 141L44 185Z"
        fill="var(--hill)"
      />
      <path
        d="M-222 174C-159 117 -92 170 -36 136C-7 120 19 116 40 117L40 174Z"
        fill="var(--ridge)"
      />
      <Bee />
      <g transform="translate(-123 68)">
        <Plant fraction={fraction} />
      </g>
      <Spark x={-56} y={31} r={0.9} />
      <Spark x={-76} y={18} r={0.45} />
      <Spark x={-213} y={110} r={0.9} />
      <Spark x={-224} y={125} r={0.4} />
      <circle cx="-297" cy="49" r="3" fill="#FF845E" />
      <circle cx="-38" cy="91" r="4" fill="#FF845E" />
      <g color="var(--accent)">
        <Spark x={-279} y={126} r={0.5} />
      </g>
      <Coral />
      {fraction === 1 && (
        <g className="stars" color="#E99709">
          <Spark x={-189} y={43} r={1.5} />
          <Spark x={-66} y={76} r={1.2} />
        </g>
      )}
    </svg>
  );
}
