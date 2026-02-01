import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Home from './pages/Home';
import DoramaDetail from './pages/DoramaDetail';
import Watch from './pages/Watch';
import Search from './pages/Search';
import Categories from './pages/Categories';
import Header from './components/Header';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <div className="flex h-screen items-center justify-center bg-background text-primary">Carregando...</div>;

  if (!isAuthenticated) return <Navigate to="/login" />;

  return <>{children}</>;
};

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Header />
      <main className="container mx-auto px-4 pb-20 pt-4">
        {children}
      </main>
    </div>
  );
};

// ...

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={
        <ProtectedRoute>
          <AppLayout>
            <Home />
          </AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/search" element={
        <ProtectedRoute>
          <AppLayout>
            <Search />
          </AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/categories" element={
        <ProtectedRoute>
          <AppLayout>
            <Categories />
          </AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/series/:id" element={
        <ProtectedRoute>
          <AppLayout>
            <DoramaDetail />
          </AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/watch/*" element={
        <ProtectedRoute>
          <Watch />
        </ProtectedRoute>
      } />
      {/* Add more routes here */}
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
