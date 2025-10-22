import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { addMovie, updateMovie, getMovieById, searchMoviesByTitle, getMovieDetails } from '../../services/movieService';

export default function MovieForm() {
  const { id } = useParams();
  const isEditMode = !!id;
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const [formData, setFormData] = useState({
    title: '',
    year: '',
    director: '',
    genre: '',
    poster: ''
  });
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formErrors, setFormErrors] = useState({});
  
  useEffect(() => {
    if (isEditMode) {
      const fetchMovie = async () => {
        try {
          setLoading(true);
          const movie = await getMovieById(id);
          setFormData({
            title: movie.title || '',
            year: movie.year || '',
            director: movie.director || '',
            genre: movie.genre || '',
            poster: movie.poster || ''
          });
        } catch (error) {
          setError('Error al cargar la película: ' + error.message);
        } finally {
          setLoading(false);
        }
      };
      
      fetchMovie();
    }
  }, [id, isEditMode]);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Limpiar error del campo cuando el usuario comienza a escribir
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: ''
      });
    }
  };
  
  const validateForm = () => {
    const errors = {};
    
    if (!formData.title.trim()) errors.title = 'El título es obligatorio';
    if (!formData.year.trim()) errors.year = 'El año es obligatorio';
    else if (!/^\d{4}$/.test(formData.year)) errors.year = 'El año debe tener 4 dígitos';
    if (!formData.director.trim()) errors.director = 'El director es obligatorio';
    if (!formData.genre.trim()) errors.genre = 'El género es obligatorio';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setError('Revisa los campos obligatorios');
      return;
    }

    if (!currentUser) {
      setError('Debes iniciar sesión para guardar una película');
      return;
    }
    
    try {
      setLoading(true);
      
      if (isEditMode) {
        await updateMovie(id, formData);
      } else {
        await addMovie(currentUser.uid, formData);
      }
      
      navigate('/');
    } catch (error) {
      setError('Error al guardar la película: ' + (error.code || error.message));
      console.error('Guardar película falló:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!searchQuery.trim()) return;
    
    try {
      setLoading(true);
      const results = await searchMoviesByTitle(searchQuery);
      setSearchResults(results || []);
    } catch (error) {
      setError('Error al buscar películas: ' + error.message);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSelectMovie = async (imdbId) => {
    try {
      setLoading(true);
      const movieDetails = await getMovieDetails(imdbId);
      
      setFormData({
        title: movieDetails.Title || '',
        year: movieDetails.Year || '',
        director: movieDetails.Director || '',
        genre: movieDetails.Genre || '',
        poster: movieDetails.Poster !== 'N/A' ? movieDetails.Poster : ''
      });
      
      setSearchResults([]);
      setSearchQuery('');
    } catch (error) {
      setError('Error al obtener detalles de la película: ' + error.message);
    } finally {
      setLoading(false);
    }
  };
  
  if (loading && isEditMode) return <div className="text-center py-10">Cargando película...</div>;
  
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">
        {isEditMode ? 'Editar Película' : 'Añadir Película'}
      </h1>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4" role="alert">
          <span className="block sm:inline">{error}</span>
        </div>
      )}
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Buscar película en OMDb</h2>
        <form onSubmit={handleSearch} className="flex items-center mb-4">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por título..."
            className="flex-grow px-4 py-2 border border-gray-300 rounded-l focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-r"
          >
            {loading ? 'Buscando...' : 'Buscar'}
          </button>
        </form>
        
        {searchResults.length > 0 && (
          <div className="mt-4">
            <h3 className="text-lg font-medium mb-2">Resultados de búsqueda:</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {searchResults.map(movie => (
                <div key={movie.imdbID} className="border rounded-lg overflow-hidden">
                  <div className="h-48 bg-gray-200">
                    {movie.Poster && movie.Poster !== 'N/A' ? (
                      <img 
                        src={movie.Poster} 
                        alt={movie.Title} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-300">
                        <span className="text-gray-500">Sin imagen</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <h4 className="font-medium">{movie.Title}</h4>
                    <p className="text-sm text-gray-600">{movie.Year}</p>
                    <button
                      type="button"
                      onClick={() => handleSelectMovie(movie.imdbID)}
                      className="mt-2 w-full bg-blue-500 hover:bg-blue-600 text-white py-1 px-2 rounded text-sm"
                    >
                      Seleccionar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Información de la película</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="title" className="block text-gray-700 font-medium mb-2">Título</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                formErrors.title ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {formErrors.title && <p className="text-red-500 text-sm mt-1">{formErrors.title}</p>}
          </div>
          
          <div className="mb-4">
            <label htmlFor="year" className="block text-gray-700 font-medium mb-2">Año</label>
            <input
              type="text"
              id="year"
              name="year"
              value={formData.year}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                formErrors.year ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {formErrors.year && <p className="text-red-500 text-sm mt-1">{formErrors.year}</p>}
          </div>
          
          <div className="mb-4">
            <label htmlFor="director" className="block text-gray-700 font-medium mb-2">Director</label>
            <input
              type="text"
              id="director"
              name="director"
              value={formData.director}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                formErrors.director ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {formErrors.director && <p className="text-red-500 text-sm mt-1">{formErrors.director}</p>}
          </div>
          
          <div className="mb-4">
            <label htmlFor="genre" className="block text-gray-700 font-medium mb-2">Género</label>
            <input
              type="text"
              id="genre"
              name="genre"
              value={formData.genre}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                formErrors.genre ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {formErrors.genre && <p className="text-red-500 text-sm mt-1">{formErrors.genre}</p>}
          </div>
          
          <div className="mb-4">
            <label htmlFor="poster" className="block text-gray-700 font-medium mb-2">URL del Poster (opcional)</label>
            <input
              type="text"
              id="poster"
              name="poster"
              value={formData.poster}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          
          {formData.poster && (
            <div className="mb-4">
              <p className="block text-gray-700 font-medium mb-2">Vista previa:</p>
              <img 
                src={formData.poster} 
                alt="Vista previa" 
                className="w-full max-w-xs h-auto rounded"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://via.placeholder.com/300x450?text=No+Image';
                }}
              />
            </div>
          )}
          
          <div className="flex justify-between mt-6">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded"
            >
              {loading ? 'Guardando...' : isEditMode ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}