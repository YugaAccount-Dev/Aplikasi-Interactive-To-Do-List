import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell.jsx'
import { TaskProvider } from './context/TaskProvider.jsx'
import { ToastProvider } from './context/ToastProvider.jsx'
import CategoriesPage from './pages/CategoriesPage.jsx'
import CalendarPage from './pages/CalendarPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import KanbanPage from './pages/KanbanPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import StatisticsPage from './pages/StatisticsPage.jsx'
import TaskCollectionPage from './pages/TaskCollectionPage.jsx'
import TasksPage from './pages/TasksPage.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <TaskProvider>
        <ToastProvider>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<DashboardPage />} />
              <Route path="tasks" element={<TasksPage />} />
              <Route path="today" element={<TaskCollectionPage mode="today" />} />
              <Route path="upcoming" element={<TaskCollectionPage mode="upcoming" />} />
              <Route path="completed" element={<TaskCollectionPage mode="completed" />} />
              <Route path="categories" element={<CategoriesPage />} />
              <Route path="calendar" element={<CalendarPage />} />
              <Route path="board" element={<KanbanPage />} />
              <Route path="statistics" element={<StatisticsPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </ToastProvider>
      </TaskProvider>
    </BrowserRouter>
  )
}
