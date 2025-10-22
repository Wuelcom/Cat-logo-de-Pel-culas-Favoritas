import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getUserMovies, deleteMovie } from '../../services/movieService';
import { Link } from 'react-router-dom';

export default function MovieList() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { currentUser } = useAuth();

  useEffect(() => {
    async function fetchMovies() {
      try {
        if (currentUser) {
          const userMovies = await getUserMovies(currentUser.uid);
          setMovies(userMovies);
        }
      } catch (error) {
        setError('Error al cargar películas: ' + error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchMovies();
  }, [currentUser]);

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta película?')) {
      try {
        await deleteMovie(id);
        setMovies(movies.filter(movie => movie.id !== id));
      } catch (error) {
        setError('Error al eliminar película: ' + error.message);
      }
    }
  };

  if (loading) return <div className="text-center py-10">Cargando películas...</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Mis Películas Favoritas</h1>
        <Link 
          to="/movies/add" 
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded"
        >
          Añadir Película
        </Link>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4" role="alert">
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      {movies.length === 0 ? (
        <div className="text-center py-10 bg-gray-50 rounded-lg">
          <p className="text-xl text-gray-600">No tienes películas guardadas.</p>
          <p className="mt-2 text-gray-500">¡Comienza añadiendo tus películas favoritas!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {movies.map(movie => (
            <div key={movie.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="h-64 bg-gray-200">
                {movie.poster ? (
                  <img 
                    src={movie.poster} 
                    alt={movie.title} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-300">
                    <span className="text-gray-500">Sin imagen</span>
                  </div>
                )}
              </div>
              <div className="p-4">
                <h2 className="text-xl font-semibold text-gray-800 mb-2">{movie.title}</h2>
                <p className="text-gray-600 mb-1">Año: {movie.year}</p>
                <p className="text-gray-600 mb-1">Director: {movie.director}</p>
                <p className="text-gray-600 mb-3">Género: {movie.genre}</p>
                <div className="flex justify-between mt-4">
                  <Link 
                    to={`/movies/edit/${movie.id}`} 
                    className="bg-blue-500 hover:bg-blue-600 text-white py-1 px-3 rounded text-sm"
                  >
                    Editar
                  </Link>
                  <button 
                    onClick={() => handleDelete(movie.id)} 
                    className="bg-red-500 hover:bg-red-600 text-white py-1 px-3 rounded text-sm"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}