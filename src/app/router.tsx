import { GameLayout } from '@src/app/GameLayout.tsx'
import { loadLevelRoute } from '@src/app/loadLevelRoute.ts'
import { PATHS } from '@src/app/paths.ts'
import { NotFound } from '@src/layout/NotFound.tsx'
import { RouteError } from '@src/layout/RouteError.tsx'
import { Shell } from '@src/layout/Shell.tsx'
import { createBrowserRouter } from 'react-router'

export const router = createBrowserRouter([
  {
    element: <Shell />,
    errorElement: <RouteError />,
    children: [
      {
        path: PATHS.map,
        element: <GameLayout />,
        children: [
          {
            path: PATHS.world,
            lazy: async () => {
              const { LevelRoute } = await loadLevelRoute()
              return { Component: LevelRoute }
            },
          },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
])
