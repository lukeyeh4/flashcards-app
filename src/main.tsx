import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { FlashcardSettingsProvider } from './settings/flashcardSettings'
import { StarredProvider } from './study/starred'
import { TestResultsProvider } from './study/testResults'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <FlashcardSettingsProvider>
        <StarredProvider>
          <TestResultsProvider>
            <App />
          </TestResultsProvider>
        </StarredProvider>
      </FlashcardSettingsProvider>
    </BrowserRouter>
  </StrictMode>,
)
