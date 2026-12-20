import { PATHS } from '@src/app/paths.ts'
import { Home } from '@src/features/home/Home.tsx'
import { NotFound } from '@src/layout/NotFound.tsx'
import { RouteError } from '@src/layout/RouteError.tsx'
import { Shell } from '@src/layout/Shell.tsx'
import { createBrowserRouter } from 'react-router'

export const router = createBrowserRouter([
  {
    element: <Shell />,
    errorElement: <RouteError />,
    children: [
      { path: PATHS.home, element: <Home /> },
      {
        path: PATHS.world,
        lazy: async () => {
          const { LevelRoute } = await import('@src/features/level/LevelRoute.tsx')
          return { Component: LevelRoute }
        },
      },
      { path: '*', element: <NotFound /> },
    ],
  },
])
