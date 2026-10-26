import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router'
import './index.css'
import Specimen from './Specimen.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MemoryRouter>
      <Specimen />
    </MemoryRouter>
  </StrictMode>,
)
