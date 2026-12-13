import { describe, expect, it } from 'vitest'
import { defaultConfig, encryptTrace } from '@/features/rotor-machines/engine/machine'
import { buildSignalPath, polylineLength, slicePolyline } from './layout'

describe('camino de la señal 3D', () => {
  const [trace] = encryptTrace(defaultConfig('M3'), 'A')

  it('genera una pieza por paso y las encadena sin saltos', () => {
    const pieces = buildSignalPath(trace.steps, 3)
    expect(pieces).toHaveLength(trace.steps.length)
    for (let i = 1; i < pieces.length; i++) {
      const prevEnd = pieces[i - 1].points.at(-1)!
      expect(pieces[i].points[0].distanceTo(prevEnd)).toBeLessThan(1e-6)
    }
  })

  it('recorta una polilínea a la fracción pedida', () => {
    const pts = buildSignalPath(trace.steps, 3)[3].points
    const half = slicePolyline(pts, 0.5)
    expect(polylineLength(half.points)).toBeCloseTo(polylineLength(pts) / 2, 5)
    expect(slicePolyline(pts, 1).points).toBe(pts)
  })
})
