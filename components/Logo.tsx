export function Logo() {
  return (
    <span className="logo">
      <svg viewBox="-50 -50 100 100" width="38" height="38" aria-hidden>
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse
            key={i}
            cy="-25"
            rx="13"
            ry="24"
            transform={"rotate(" + i * 45 + ")"}
            fill="var(--accent)"
          />
        ))}
        <circle r="16" fill="#FFD658" />
      </svg>
      Petal
    </span>
  );
}
