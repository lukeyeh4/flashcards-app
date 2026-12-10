import { Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import Home from './pages/Home'
import Decks from './pages/Decks'
import DeckDetail from './pages/DeckDetail'
import Study from './pages/Study'
import PracticeTest from './pages/PracticeTest'
import Tests from './pages/Tests'
import Stats from './pages/Stats'
import CardEditor from './pages/CardEditor'
import Settings from './pages/Settings'
import Placeholder from './pages/Placeholder'
import ButtonOptions from './pages/ButtonOptions'
import MenuOptions from './pages/MenuOptions'
import TimeOptions from './pages/TimeOptions'

export default function App() {
  return (
    <Routes>
      {/* Pages with the sidebar */}
      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/decks" element={<Decks />} />
        <Route path="/decks/folder/:folderId" element={<Decks />} />
        <Route path="/decks/:deckId" element={<DeckDetail />} />
        <Route path="/tests" element={<Tests />} />
        <Route path="/stats" element={<Stats />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Placeholder title="Page not found" />} />
      </Route>

      {/* Design exploration: compare heading button styles */}
      <Route path="/design/buttons" element={<ButtonOptions />} />
      <Route path="/design/menus" element={<MenuOptions />} />
      <Route path="/design/time" element={<TimeOptions />} />

      {/* Full-screen focus pages */}
      <Route path="/decks/:deckId/study" element={<Study />} />
      <Route path="/decks/:deckId/test" element={<PracticeTest />} />
      <Route path="/decks/folder/:folderId/study" element={<Study />} />
      <Route path="/decks/folder/:folderId/test" element={<PracticeTest />} />
      <Route path="/decks/:deckId/cards/new" element={<CardEditor />} />
    </Routes>
  )
}
