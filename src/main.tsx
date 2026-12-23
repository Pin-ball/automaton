import { router } from '@src/app/router.tsx'
import '@src/i18n/index.ts'
import '@src/styles/index.css'
import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'

const AnnotationToolbar = import.meta.env.DEV
  ? lazy(async () => ({ default: (await import('agentation')).Agentation }))
  : null

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
    {AnnotationToolbar && (
      <Suspense fallback={null}>
        <AnnotationToolbar appName="automaton" />
      </Suspense>
    )}
  </StrictMode>,
)
