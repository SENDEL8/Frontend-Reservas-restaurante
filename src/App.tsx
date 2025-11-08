import React from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import Home from './components/Home';
import ReservationForm from './components/ReservationForm';
import Dashboard from './components/Dashboard';
import TableManagement from './components/TableManagement';
import CustomerHistory from './components/CustomerHistory';
import UserManagement from './components/UserManagement'; // Import UserManagement
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import './App.css';

function App() {
  const { isAuthenticated, logout, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation(); // Get current location

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen text-xl">Loading application...</div>;
  }

  // Check if the current path is login or register
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <div className="min-h-screen bg-gray-100">
      {!isAuthPage && ( // Conditionally render navigation
        <nav className="bg-blue-600 p-4 text-white">
          <ul className="flex space-x-4 items-center">
            <li>
              <Link to="/" className="hover:underline">Home</Link>
            </li>
            <li>
              <Link to="/reserve" className="hover:underline">Reservar</Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:underline">Dashboard</Link>
            </li>
            <li>
              <Link to="/tables" className="hover:underline">Gestión de Mesas</Link>
            </li>
            <li>
              <Link to="/customers" className="hover:underline">Historial de Clientes</Link>
            </li>
            <li> {/* Add new navigation link */}
              <Link to="/users" className="hover:underline">Gestión de Usuarios</Link>
            </li>
            <li className="ml-auto">
              {isAuthenticated ? (
                <button onClick={handleLogout} className="hover:underline bg-red-500 px-3 py-1 rounded">Logout</button>
              ) : (
                <div className="flex space-x-4">
                  <Link to="/login" className="hover:underline">Login</Link>
                  <Link to="/register" className="hover:underline">Register</Link>
                </div>
              )}
            </li>
          </ul>
        </nav>
      )}

      {/* Render main content or just the auth routes */}
      {isAuthPage ? (
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      ) : (
        <main className="container mx-auto mt-4">
          <Routes>
            <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
            <Route path="/reserve" element={<ProtectedRoute><ReservationForm /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/tables" element={<ProtectedRoute><TableManagement /></ProtectedRoute>} />
            <Route path="/customers" element={<ProtectedRoute><CustomerHistory /></ProtectedRoute>} />
            <Route path="/users" element={<ProtectedRoute><UserManagement /></ProtectedRoute>} /> {/* Add new route */}
          </Routes>
        </main>
      )}
    </div>
  );
}

export default App;