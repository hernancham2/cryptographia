import { useId } from 'react'

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
// Alfabeto del anillo interior, mezclado como en un disco de cifrado de Alberti.
const INNER = 'QWERTZUIOPASDFGHJKLYXCVBNM'

const C = 200

function Ring({
  letters,
  radius,
  size,
  className,
}: {
  letters: string
  radius: number
  size: number
  className?: string
}) {
  return (
    <g className={className}>
      {[...letters].map((ch, i) => (
        <text
          key={ch}
          x={C}
          y={C - radius}
          transform={`rotate(${(i * 360) / letters.length} ${C} ${C})`}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={size}
          fontWeight={600}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {ch}
        </text>
      ))}
    </g>
  )
}

function Ticks({
  radius,
  length,
  count,
}: {
  radius: number
  length: number
  count: number
}) {
  return (
    <g stroke="currentColor" strokeWidth={1}>
      {Array.from({ length: count }, (_, i) => (
        <line
          key={i}
          x1={C}
          x2={C}
          y1={C - radius}
          y2={C - radius + (i % 2 === 0 ? length : length * 0.55)}
          transform={`rotate(${(i * 360) / count} ${C} ${C})`}
        />
      ))}
    </g>
  )
}

/** Disco de cifrado al estilo de Alberti: el anillo interior gira despacio. */
export function CipherDisc({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg
      viewBox="0 0 400 400"
      role="img"
      aria-label="Disco de cifrado con dos anillos de letras"
      className={className}
    >
      <defs>
        <radialGradient id={`${id}-brass`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="oklch(0.9 0.1 88)" />
          <stop offset="0.55" stopColor="oklch(0.74 0.12 80)" />
          <stop offset="1" stopColor="oklch(0.52 0.09 70)" />
        </radialGradient>
        <radialGradient id={`${id}-paper`} cx="50%" cy="50%" r="60%">
          <stop offset="0" stopColor="var(--card)" />
          <stop offset="1" stopColor="var(--secondary)" />
        </radialGradient>
      </defs>

      {/* anillo exterior fijo */}
      <circle
        cx={C}
        cy={C}
        r={196}
        fill={`url(#${id}-paper)`}
        stroke="var(--primary)"
        strokeWidth={3}
      />
      <circle
        cx={C}
        cy={C}
        r={190}
        fill="none"
        stroke="var(--primary)"
        strokeWidth={0.8}
      />
      <g fill="var(--primary)" color="var(--primary)">
        <Ring letters={ALPHABET} radius={168} size={19} />
        <Ticks radius={150} length={9} count={52} />
      </g>
      <circle
        cx={C}
        cy={C}
        r={146}
        fill="none"
        stroke="var(--primary)"
        strokeWidth={1.5}
      />

      {/* anillo interior móvil */}
      <g className="disc-spin" style={{ transformOrigin: `${C}px ${C}px` }}>
        <circle cx={C} cy={C} r={144} fill="var(--accent)" opacity={0.55} />
        <g fill="var(--foreground)" color="var(--foreground)">
          <Ring letters={INNER} radius={122} size={16} />
          <Ticks radius={104} length={8} count={52} />
        </g>
        <circle
          cx={C}
          cy={C}
          r={102}
          fill="none"
          stroke="var(--primary)"
          strokeWidth={1.5}
        />
        {/* marca de índice */}
        <path d="M200 52 l6 -12 h-12 z" fill="var(--stamp)" />
      </g>

      {/* centro de latón */}
      <circle
        cx={C}
        cy={C}
        r={98}
        fill="var(--card)"
        stroke="var(--primary)"
        strokeWidth={1}
      />
      <g stroke="var(--primary)" strokeWidth={0.7} opacity={0.5} fill="none">
        <circle cx={C} cy={C} r={84} />
        <circle cx={C} cy={C} r={70} strokeDasharray="2 4" />
        <path d="M200 112 V288 M112 200 H288" />
        <path d="M138 138 L262 262 M262 138 L138 262" opacity={0.6} />
      </g>
      <circle
        cx={C}
        cy={C}
        r={44}
        fill={`url(#${id}-brass)`}
        stroke="oklch(0.4 0.07 70)"
        strokeWidth={1.5}
      />
      <circle
        cx={C}
        cy={C}
        r={34}
        fill="none"
        stroke="oklch(0.95 0.05 90)"
        strokeWidth={0.8}
        opacity={0.7}
      />
      <circle cx={C} cy={C} r={8} fill="oklch(0.35 0.06 70)" />
      <text
        x={C}
        y={C + 66}
        textAnchor="middle"
        fontSize={9}
        letterSpacing={3}
        fill="var(--muted-foreground)"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        CRYPTOGRAPHIA
      </text>
    </svg>
  )
}
