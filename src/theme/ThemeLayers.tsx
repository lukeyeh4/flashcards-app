import { ClassVariant } from '../dev/variants'

// Rustic layers over the Stationery theme (DESIGN.md › Rustic layers). Each is a class on <html>
// that src/theme/rustic.css hangs off; dev can turn each off from the Variants panel.
export default function ThemeLayers() {
  return (
    <>
      <ClassVariant id="theme.edges" label="Rustic · Imperfect edges" options={{ On: 'rustic-edges', Off: '' }} />
      <ClassVariant id="theme.hand" label="Rustic · Handwriting" options={{ On: 'rustic-hand', Off: '' }} />
      <ClassVariant id="theme.materials" label="Rustic · Materials" options={{ On: 'rustic-materials', Off: '' }} />
    </>
  )
}
