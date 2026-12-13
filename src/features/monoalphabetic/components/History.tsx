import { Story } from '@/components/workbench/Workbench'

const STORIES = {
  atbash: {
    title: 'Un espejo en la Biblia hebrea',
    text: [
      'Atbash toma su nombre de las parejas del alfabeto hebreo: la primera letra (álef) con la última (tav), la segunda (bet) con la penúltima (shin).',
      'En el libro de Jeremías aparece «Sesac» en lugar de «Babel», un ejemplo clásico de esta sustitución.',
      'No tiene clave: quien conoce el método lee el mensaje. Aplicarlo dos veces devuelve el original.',
    ],
  },
  caesar: {
    title: 'La clave de Julio César',
    text: [
      'Suetonio cuenta que Julio César escribía sus asuntos reservados cambiando cada letra por la que está tres puestos más adelante.',
      'Solo hay tantas claves como letras, así que basta probarlas todas: mira la pestaña «Fuerza bruta».',
    ],
  },
  affine: {
    title: 'César con multiplicación',
    text: [
      'El cifrado afín generaliza a César: multiplica la posición de la letra por a y después suma b. Con a = 1 es exactamente César.',
      'a debe ser coprimo con el tamaño del alfabeto; si no, dos letras distintas darían el mismo resultado y no se podría descifrar.',
      'Basta identificar dos parejas de letras, por ejemplo por su frecuencia, para resolver el sistema y obtener la clave.',
    ],
  },
  pigpen: {
    title: 'El alfabeto de los masones',
    text: [
      'En vez de cambiar unas letras por otras, las cambia por dibujos: el trozo de rejilla o de aspa donde está cada letra.',
      'Se asocia con la francmasonería del siglo XVIII. Existen variantes que reparten las letras de otra forma.',
      'Los dibujos despistan, pero sigue siendo una sustitución fija: cae con análisis de frecuencias.',
    ],
  },
  bacon: {
    title: 'Ocultar, no solo cifrar',
    text: [
      'Francis Bacon describió su alfabeto «biliteral» a comienzos del siglo XVII: cada letra son cinco signos de dos clases.',
      'Como solo importan dos clases, se pueden esconder en cualquier cosa: dos tipos de letra, mayúsculas y minúsculas… Es esteganografía.',
      'El índice lo llama «de Roger Bacon», un fraile del siglo XIII que también escribió sobre escritura secreta, pero el método biliteral es de Francis Bacon.',
    ],
  },
  chaucer: {
    title: 'Los signos del «Equatorie»',
    text: [
      '«The Equatorie of the Planetis» (hacia 1393) explica cómo construir un instrumento astronómico e incluye pasajes cifrados con signos.',
      'Derek de Solla Price lo estudió en los años cincuenta y lo atribuyó a Geoffrey Chaucer. La atribución se discute: varios especialistas creen que lo escribió el monje John Westwyk.',
      'Los signos de este simulador son astronómicos y sirven para practicar la idea: no reproducen los del manuscrito.',
    ],
  },
}

export function History({ story }: { story: keyof typeof STORIES }) {
  return <Story {...STORIES[story]} />
}
