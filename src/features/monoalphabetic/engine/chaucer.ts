/**
 * Cifrado de símbolos al estilo de «The Equatorie of the Planetis» (1393), atribuido a
 * Chaucer. Estos signos astronómicos son una recreación didáctica: NO son los del
 * manuscrito.
 */
import { ALPHABET_26 } from '@/lib/alphabet'

/** El sufijo U+FE0E pide dibujar el signo como texto y no como emoji. */
export const SYMBOLS = Array.from('☉☽☿♀♁♂♃♄♈♉♊♋♌♍♎♏♐♑♒♓☊☋☌☍△□', (s) => `${s}︎`)

export const symbolOf = (letter: string) => SYMBOLS[ALPHABET_26.indexOf(letter)]
