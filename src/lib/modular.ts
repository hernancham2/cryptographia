export const mod = (n: number, m: number) => ((n % m) + m) % m

export const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))

/** Los números con inverso en un alfabeto de `m` letras: los coprimos con `m`. */
export const validMultipliers = (m: number) =>
  Array.from({ length: m - 1 }, (_, i) => i + 1).filter((a) => gcd(a, m) === 1)

export function modInverse(a: number, m: number): number {
  const inverse = validMultipliers(m).find((x) => mod(a * x, m) === 1)
  if (inverse === undefined) throw new Error(`${a} no tiene inverso módulo ${m}`)
  return inverse
}
