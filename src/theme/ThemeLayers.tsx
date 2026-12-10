import { ClassVariant } from '../dev/variants'

// Rustic layers over the Stationery theme (DESIGN.md › Rustic layers). Each is a class on <html>
// that src/theme/rustic.css hangs off; dev can turn each off from the Variants panel.
// Also holds the SVG filter that makes outlines wobble like a pen line.
export default function ThemeLayers() {
  return (
    <>
      <ClassVariant id="theme.edges" label="Rustic · Imperfect edges" options={{ On: 'rustic-edges', Off: '' }} />
      <ClassVariant id="theme.hand" label="Rustic · Handwriting" options={{ On: 'rustic-hand', Off: '' }} />
      <ClassVariant id="theme.materials" label="Rustic · Materials" options={{ On: 'rustic-materials', Off: '' }} />
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="3" />
          <feDisplacementMap in="SourceGraphic" scale="2.2" />
        </filter>
      </svg>
    </>
  )
}
