import { Story } from '@/components/workbench/Workbench'

const STORIES = {
  polybius: {
    title: 'Señales con antorchas',
    text: [
      'El historiador griego Polibio describió en el siglo II a. C. un cuadrado para transmitir letras a distancia: con antorchas se indicaban la fila y la columna.',
      'Convierte letras en números pequeños, una idea que reaparece en el código de golpes entre presos y dentro de cifrados como ADFGVX.',
    ],
  },
  playfair: {
    title: 'Inventado por Wheatstone, famoso por Playfair',
    text: [
      'Charles Wheatstone ideó el sistema en 1854; su amigo lord Playfair lo promovió y se quedó con el nombre.',
      'Cifrar parejas en vez de letras sueltas oculta mucho mejor las frecuencias: hay cientos de parejas posibles.',
      'El ejército británico lo usó en la guerra de los bóeres y en la Primera Guerra Mundial porque se podía aplicar a mano en el campo.',
    ],
  },
  hill: {
    title: 'El álgebra lineal entra en la cifra',
    text: [
      'Lester S. Hill lo publicó en 1929: cada bloque de letras es un vector que se multiplica por una matriz clave.',
      'Una sola letra distinta cambia todo el bloque, así que disimula las frecuencias mejor cuanto mayor es la matriz.',
      'Es completamente lineal: con suficientes parejas de texto claro y cifrado, la clave se obtiene resolviendo un sistema de ecuaciones.',
    ],
  },
}

export function History({ story }: { story: keyof typeof STORIES }) {
  return <Story {...STORIES[story]} />
}
