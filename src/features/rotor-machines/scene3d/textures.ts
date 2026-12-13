import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { ALPHABET } from '@/features/rotor-machines/engine/data'

const cache = new Map<string, CanvasTexture>()

function make(canvas: HTMLCanvasElement) {
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export function letterTexture(ch: string, color: string): CanvasTexture {
  const key = `${ch}|${color}`
  const hit = cache.get(key)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = color
  ctx.font = '700 68px ui-sans-serif, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(ch, 48, 52)
  const tex = make(canvas)
  cache.set(key, tex)
  return tex
}

/**
 * Anillo de letras alrededor del rotor. La letra L ocupa la casilla (6 - L) mod 26
 * para que coincida con la orientación de las coordenadas del cilindro de three.js.
 */
export function ringTexture(ink: string, band: string): CanvasTexture {
  const key = `ring|${ink}|${band}`
  const hit = cache.get(key)
  if (hit) return hit
  const tile = 64
  const canvas = document.createElement('canvas')
  canvas.width = tile * 26
  canvas.height = tile
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = band
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = ink
  ctx.font = '700 40px ui-sans-serif, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let l = 0; l < 26; l++) {
    const k = (((6 - l) % 26) + 26) % 26
    ctx.save()
    ctx.translate((k + 0.5) * tile, tile / 2 + 2)
    ctx.rotate(Math.PI / 2)
    ctx.fillText(ALPHABET[l], 0, 0)
    ctx.restore()
  }
  const tex = make(canvas)
  tex.wrapS = RepeatWrapping
  cache.set(key, tex)
  return tex
}

/** Etiqueta con línea guía; `side` indica hacia dónde queda el texto respecto al punto anclado. */
export function labelTexture(
  text: string,
  ink: string,
  side: 'left' | 'right',
): CanvasTexture {
  const key = `label|${text}|${ink}|${side}`
  const hit = cache.get(key)
  if (hit) return hit
  const w = 256
  const h = 48
  const line = 52
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = ink
  ctx.strokeStyle = ink
  ctx.lineWidth = 2
  ctx.font = '500 24px ui-sans-serif, system-ui, sans-serif'
  ctx.textBaseline = 'middle'
  const left = side === 'left'
  ctx.textAlign = left ? 'right' : 'left'
  ctx.fillText(text, left ? w - line - 8 : line + 8, h / 2 + 1)
  ctx.beginPath()
  ctx.moveTo(left ? w - line : 0, h / 2)
  ctx.lineTo(left ? w : line, h / 2)
  ctx.stroke()
  const tex = make(canvas)
  cache.set(key, tex)
  return tex
}

/** Chapa con la letra visible en la ventana del rotor (y ↻ si acaba de avanzar). */
export function badgeTexture(text: string, color: string, bg: string): CanvasTexture {
  const key = `badge|${text}|${color}|${bg}`
  const hit = cache.get(key)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 72
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = bg
  ctx.strokeStyle = color
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.roundRect(4, 4, 120, 64, 12)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = color
  ctx.font = '700 40px ui-monospace, monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 64, 38)
  const tex = make(canvas)
  cache.set(key, tex)
  return tex
}
