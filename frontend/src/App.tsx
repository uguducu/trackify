import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { PrivateRoute } from './components/PrivateRoute';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { LogsPage } from './pages/LogsPage';
import { authService } from './services/authService';
import { ThemeProvider } from './contexts/ThemeContext';

function App() {
  return (
    <ThemeProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout>
                <DashboardPage />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/sources/:logSourceId/collections"
          element={
            <PrivateRoute>
              <Layout>
                <CollectionsPage />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/sources/:logSourceId/collections/:collectionName/logs"
          element={
            <PrivateRoute>
              <Layout>
                <LogsPage />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="*"
          element={
            authService.isAuthenticated()
              ? <Navigate to="/" replace />
              : <Navigate to="/login" replace />
          }
        />
      </Routes>
    </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
