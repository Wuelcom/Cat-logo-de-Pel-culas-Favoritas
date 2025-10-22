import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function Navbar() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  return (
    <nav className="bg-indigo-600 text-white shadow-md">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="text-xl font-bold">Catálogo de Películas</Link>
        <div>
          {currentUser ? (
            <div className="flex items-center space-x-4">
              <span className="hidden md:inline">{currentUser.email}</span>
              <button 
                onClick={handleLogout}
                className="bg-indigo-700 hover:bg-indigo-800 px-4 py-2 rounded"
              >
                Cerrar Sesión
              </button>
            </div>
          ) : (
            <div className="space-x-2">
              <Link 
                to="/login" 
                className="bg-indigo-700 hover:bg-indigo-800 px-4 py-2 rounded"
              >
                Iniciar Sesión
              </Link>
              <Link 
                to="/signup" 
                className="bg-white text-indigo-600 hover:bg-gray-100 px-4 py-2 rounded"
              >
                Registrarse
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}