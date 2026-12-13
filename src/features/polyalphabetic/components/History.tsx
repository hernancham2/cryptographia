import { Story } from '@/components/workbench/Workbench'

const STORIES = {
  vigenere: {
    title: 'El «indescifrable» que no lo era',
    text: [
      'Blaise de Vigenère publicó en 1586 un tratado con sistemas de clave. El de palabra repetida que hoy lleva su nombre lo había descrito antes Giovan Battista Bellaso, en 1553.',
      'Como una misma letra se cifra de varias formas, el análisis de frecuencias simple falla. Se le llamó «le chiffre indéchiffrable».',
      'Charles Babbage y, en 1863, Friedrich Kasiski mostraron cómo romperlo: las repeticiones delatan la longitud de la clave, y luego cada columna es un simple César.',
    ],
  },
  vernam: {
    title: 'El único secreto perfecto',
    text: [
      'Gilbert Vernam patentó en 1919 un teletipo que combinaba el mensaje con una cinta de clave mediante XOR. Joseph Mauborgne propuso que la cinta fuera aleatoria y no se reutilizara.',
      'Claude Shannon demostró que, con una clave aleatoria, tan larga como el mensaje y usada una sola vez, el criptograma no revela nada salvo la longitud.',
      'La dificultad es repartir la clave. Reutilizarla rompe la seguridad: el proyecto Venona leyó mensajes soviéticos por ese error.',
    ],
  },
  alberti: {
    title: 'El primer disco de cifra',
    text: [
      'Leon Battista Alberti, arquitecto y humanista, describió hacia 1467 un disco con dos anillos concéntricos.',
      'Al girar el disco durante el mensaje se cambia de alfabeto: es el comienzo de la sustitución polialfabética.',
      'El anillo exterior no tiene H, J, K, U, W ni Y. Las cifras 1 a 4 servían para formar grupos de un libro de códigos.',
    ],
  },
}

export function History({ story }: { story: keyof typeof STORIES }) {
  return <Story {...STORIES[story]} />
}
