import { symbolOf } from '@/features/monoalphabetic/engine/chaucer'
import { dotOf, glyphOf, glyphPath } from '@/features/monoalphabetic/engine/pigpen'
import { cn } from '@/lib/utils'

export type SymbolCipher = 'pigpen' | 'chaucer'

export function Glyph({
  cipher,
  letter,
  className,
}: {
  cipher: SymbolCipher
  letter: string
  className?: string
}) {
  if (cipher === 'chaucer') {
    return (
      <span
        className={cn(
          'inline-grid size-7 place-items-center text-2xl leading-none',
          className,
        )}
      >
        {symbolOf(letter)}
      </span>
    )
  }
  const glyph = glyphOf(letter)
  const [x, y] = dotOf(glyph)
  return (
    <svg
      viewBox="0 0 30 30"
      className={cn('size-7 fill-none stroke-current', className)}
      strokeWidth={2.2}
      strokeLinecap="square"
      aria-hidden
    >
      <path d={glyphPath(glyph)} />
      {glyph.dot && <circle cx={x} cy={y} r={2.4} className="fill-current stroke-none" />}
    </svg>
  )
}
