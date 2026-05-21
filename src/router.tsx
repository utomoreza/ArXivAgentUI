import { createBrowserRouter } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import DailyPage from './pages/DailyPage'
import WeeklyPage from './pages/WeeklyPage'
import RedirectPage from './pages/RedirectPage'

export const routes = [
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <RedirectPage /> },
      { path: 'daily/:date', element: <DailyPage /> },
      { path: 'weekly/:weekStart', element: <WeeklyPage /> },
    ],
  },
]

export const router = createBrowserRouter(routes)
