import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { FlashcardSettingsProvider } from './settings/flashcardSettings'
import { StarredProvider } from './study/starred'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <FlashcardSettingsProvider>
        <StarredProvider>
          <App />
        </StarredProvider>
      </FlashcardSettingsProvider>
    </BrowserRouter>
  </StrictMode>,
)
