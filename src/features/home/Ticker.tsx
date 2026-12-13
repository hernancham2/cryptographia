/** Franja de telegrama cifrado: ambiente de época, sin función. */
export function Ticker() {
  const text =
    'VCRTU NYJVA MBBMK YTJDJ KWPXR TXJQS FNPBW YJJCO ECZSS HLDZP EQSZA OAIMF AINUU BNJEV ZQHBE IBZEH RMGVU YSLBE SPLKK JKIRN '
  return (
    <div
      className="overflow-hidden border-b bg-primary py-2 font-mono text-xs tracking-[0.35em] text-primary-foreground/80"
      aria-hidden
    >
      <p className="whitespace-nowrap">{text.repeat(4)}</p>
    </div>
  )
}
