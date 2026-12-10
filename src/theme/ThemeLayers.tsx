import { ClassVariant } from '../dev/variants'

// Rustic layers over the Stationery theme (DESIGN.md › Rustic layers). Each is a class on <html>
// that src/theme/rustic.css hangs off; dev can turn each off from the Variants panel.
export default function ThemeLayers() {
  return (
    <>
      {/* How surfaces are built: see src/theme/structure-*.css. */}
      <ClassVariant
        id="theme.structure"
        label="Structure"
        options={{ '1 · Sheets': 'structure-sheets', '2 · Notebook': 'structure-notebook', '3 · Soft 3D': 'structure-soft', 'Boxes (before)': '' }}
      />
      <ClassVariant id="theme.edges" label="Rustic · Imperfect edges" options={{ Off: '', On: 'rustic-edges' }} />
      <ClassVariant id="theme.hand" label="Rustic · Handwriting" options={{ On: 'rustic-hand', Off: '' }} />
      <ClassVariant id="theme.materials" label="Rustic · Materials" options={{ On: 'rustic-materials', Off: '' }} />
    </>
  )
}
