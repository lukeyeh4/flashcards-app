import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { DevVariantsProvider } from './dev/variants'
import { FlashcardSettingsProvider } from './settings/flashcardSettings'
import { StarredProvider } from './study/starred'
import { TestResultsProvider } from './study/testResults'
import './index.css'

// Imported by main.tsx once the data has loaded.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <FlashcardSettingsProvider>
        <StarredProvider>
          <TestResultsProvider>
            <DevVariantsProvider>
              <App />
            </DevVariantsProvider>
          </TestResultsProvider>
        </StarredProvider>
      </FlashcardSettingsProvider>
    </BrowserRouter>
  </StrictMode>,
)
