import React from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import Home from './components/Home';
import ReservationForm from './components/ReservationForm';
import Dashboard from './components/Dashboard';
import TableManagement from './components/TableManagement';
import CustomerHistory from './components/CustomerHistory';
import UserManagement from './components/UserManagement';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import './App.css';

// Define a type for the navigation links with roles
interface NavLink {
  to: string;
  text: string;
  roles: string[]; // Array of allowed roles
}

const allNavLinks: NavLink[] = [
  { to: '/', text: 'Home', roles: ['admin', 'recepcionista'] },
  { to: '/reserve', text: 'Reservar', roles: ['admin', 'recepcionista'] },
  { to: '/dashboard', text: 'Dashboard', roles: ['admin', 'recepcionista'] },
  { to: '/tables', text: 'Gestión de Mesas', roles: ['admin', 'recepcionista'] }, // Added 'recepcionista'
  { to: '/customers', text: 'Historial de Clientes', roles: ['admin', 'recepcionista'] },
  { to: '/users', text: 'Gestión de Usuarios', roles: ['admin'] },
];

function App() {
  const { isAuthenticated, logout, loading, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen text-xl">Loading application...</div>;
  }

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  if (isAuthPage) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    );
  }

  const userRole = user?.rol?.rol;
  const visibleNavLinks = allNavLinks.filter(link => link.roles.includes(userRole || ''));

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-blue-800 text-white flex flex-col">
        <div className="p-4 border-b border-blue-700">
          <h1 className="text-2xl font-bold">Restaurante</h1>
          {user && <span className="text-sm text-blue-300">Bienvenido, {user.nombre} ({user.rol.rol})</span>}
        </div>
        <nav className="flex-1 px-2 py-4 space-y-2">
          {visibleNavLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`flex items-center px-4 py-2.5 rounded-lg transition-colors duration-200 ${
                location.pathname === link.to
                  ? 'bg-blue-900 text-white'
                  : 'hover:bg-blue-700 hover:text-white'
              }`}
            >
              {link.text}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-blue-700">
          {isAuthenticated && (
            <button
              onClick={handleLogout}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
            >
              Logout
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-auto">
        <Routes>
          <Route path="/" element={<ProtectedRoute requiredRoles={['admin', 'recepcionista']}><Home /></ProtectedRoute>} />
          <Route path="/reserve" element={<ProtectedRoute requiredRoles={['admin', 'recepcionista']}><ReservationForm /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute requiredRoles={['admin', 'recepcionista']}><Dashboard /></ProtectedRoute>} />
          <Route path="/tables" element={<ProtectedRoute requiredRoles={['admin', 'recepcionista']}><TableManagement /></ProtectedRoute>} />
          <Route path="/customers" element={<ProtectedRoute requiredRoles={['admin', 'recepcionista']}><CustomerHistory /></ProtectedRoute>} />
          <Route path="/users" element={<ProtectedRoute requiredRoles={['admin']}><UserManagement /></ProtectedRoute>} />
        </Routes>
      </main>
    </div>
  );
}

export default App;