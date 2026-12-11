import { loadData } from './data/sample'

// Load decks, cards and answers from IndexedDB before any page module runs:
// pages and helpers read the data synchronously (some at import time).
loadData()
  .catch((e) => console.error('Loading data failed', e))
  .then(() => import('./root'))
