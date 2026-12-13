import { Story } from '@/components/workbench/Workbench'

const STORIES = {
  rossignol: {
    title: 'La Gran Cifra del Rey Sol',
    text: [
      'Antoine Rossignol y su hijo Bonaventure crearon para Luis XIV una cifra en la que los números representaban sílabas, con números que solo despistaban y otros que anulaban el anterior.',
      'Cayó en desuso y nadie supo leerla durante unos dos siglos, hasta que Étienne Bazeries la descifró en la década de 1890.',
      'La tabla de este simulador se genera al azar para practicar la idea; no es la histórica.',
    ],
  },
  adfgvx: {
    title: 'La cifra de la ofensiva de 1918',
    text: [
      'La ideó el oficial alemán Fritz Nebel. Primero se llamó ADFGX, con un cuadrado 5×5; en 1918 se añadió la V para incluir las cifras.',
      'Se eligieron esas seis letras porque sus sonidos en morse se confunden poco.',
      'El francés Georges Painvin logró romper mensajes en plena guerra, con un esfuerzo enorme.',
    ],
  },
  vic: {
    title: 'La moneda hueca',
    text: [
      'VIC era el nombre en clave del agente soviético Reino Häyhänen, que en 1957 se pasó a los estadounidenses y explicó la cifra.',
      'Un mensaje escondido en una moneda hueca, hallado en Nueva York en 1953, no se pudo leer hasta entonces.',
      'Fue una de las cifras manuales más difíciles que se conocen. Aquí se muestra una versión simplificada.',
    ],
  },
  bifid: {
    title: 'Delastelle y la fracción de letras',
    text: [
      'Félix Delastelle, un aficionado francés, lo publicó a finales del siglo XIX.',
      'Cada letra se parte en fila y columna y las mitades se reparten entre letras distintas, así que cada letra cifrada depende de dos del mensaje.',
    ],
  },
  trifid: {
    title: 'Tres coordenadas en vez de dos',
    text: [
      'Es la extensión del bífido que también propuso Delastelle: un cubo 3×3×3 con 27 signos.',
      'Al haber tres coordenadas, cada letra cifrada depende de hasta tres letras del mensaje.',
    ],
  },
  foursquare: {
    title: 'Cuatro cuadrados',
    text: [
      'También de Delastelle: cifra parejas de letras usando dos cuadrados normales y dos con clave.',
      'A diferencia de Playfair, una pareja con las dos letras iguales no necesita trato especial.',
    ],
  },
}

export function History({ story }: { story: keyof typeof STORIES }) {
  return <Story {...STORIES[story]} />
}
