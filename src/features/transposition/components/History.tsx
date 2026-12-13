import { Story } from '@/components/workbench/Workbench'

const STORIES = {
  scytale: {
    title: 'La vara espartana',
    text: [
      'Se enrollaba una tira de cuero en una vara, se escribía a lo largo y, al desenrollarla, las letras quedaban desordenadas. Solo otra vara del mismo grosor las volvía a juntar.',
      'Plutarco la describe en su vida de Lisandro. Algunos historiadores dudan de que se usara realmente para cifrar.',
    ],
  },
  railfence: {
    title: 'La cerca en zigzag',
    text: [
      'El mensaje se escribe subiendo y bajando entre varios «raíles» y se lee raíl por raíl, como los troncos de una cerca en zigzag.',
      'La clave es solo el número de raíles, así que se rompe probándolos todos.',
    ],
  },
  columnar: {
    title: 'Columnas en orden alfabético',
    text: [
      'El mensaje se escribe en filas bajo una palabra clave y las columnas se leen según el orden alfabético de sus letras.',
      'Fue muy usada como cifrado de campo. En 1918 el ADFGVX alemán la combinó con un cuadrado de Polibio.',
    ],
  },
  double: {
    title: 'Dos pasadas, mucho más difícil',
    text: [
      'Se aplica la transposición columnar y, sobre el resultado, otra con una segunda clave.',
      'Se usó en las dos guerras mundiales. Los agentes británicos de la SOE sacaban las claves de poemas memorizados.',
    ],
  },
  route: {
    title: 'Recorrer una tabla',
    text: [
      'El mensaje se escribe en una tabla y se lee siguiendo un camino acordado: en espiral, en serpiente o en diagonal.',
      'El ejército de la Unión usó cifrados de ruta en la guerra de Secesión, moviendo palabras enteras en lugar de letras.',
    ],
  },
  interrupted: {
    title: 'Huecos para despistar',
    text: [
      'Es una columnar en la que las filas se cortan en lugares que dependen de la clave, dejando huecos.',
      'Esas columnas irregulares estorban a quien intenta reconstruir la tabla. La cifra VIC soviética empleaba una transposición de este tipo.',
    ],
  },
}

export function History({ story }: { story: keyof typeof STORIES }) {
  return <Story {...STORIES[story]} />
}
