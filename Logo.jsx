export default function Logo({ size = 34, showText = true }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <svg width={size} height={size} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F7931A" />
            <stop offset="100%" stopColor="#C2710C" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill="url(#logoGrad)" />
        <text x="32" y="44" fontSize="38" fontWeight="700" textAnchor="middle" fill="#ffffff" fontFamily="Arial, sans-serif">₿</text>
      </svg>
      {showText && (
        <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: 0.2 }}>
          BTC Hansswag
        </span>
      )}
    </div>
  );
}