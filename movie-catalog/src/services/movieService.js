import { db, auth } from '../firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, getDoc, query, where } from 'firebase/firestore';
import axios from 'axios';

const OMDB_API_KEY = '8c5f7fc9'; // API key válida para OMDB
const OMDB_API_URL = 'https://www.omdbapi.com/';

// Fallback REST para crear documento en Firestore cuando el canal gRPC falla
async function restAddMovie(userId, movieData) {
  console.log('🔄 Usando fallback REST para crear película');
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error('No se pudo obtener el token de autenticación');
  const projectId = process.env.REACT_APP_FIREBASE_PROJECT_ID;
  if (!projectId) throw new Error('Falta REACT_APP_FIREBASE_PROJECT_ID en entorno');
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/movies`;
  const newMovie = {
    ...movieData,
    userId,
    createdAt: new Date().toISOString(),
  };
  const body = {
    fields: {
      title: { stringValue: newMovie.title },
      year: { stringValue: newMovie.year },
      director: { stringValue: newMovie.director },
      genre: { stringValue: newMovie.genre },
      poster: { stringValue: newMovie.poster || '' },
      userId: { stringValue: newMovie.userId },
      createdAt: { stringValue: newMovie.createdAt },
    },
  };
  const res = await axios.post(url, body, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const name = res.data.name || '';
  const id = name.split('/').pop();
  console.log('✅ REST creó la película con ID:', id);
  return { id, ...newMovie };
}

// Funciones CRUD para películas
export const addMovie = async (userId, movieData) => {
  try {
    console.log('🎬 Iniciando addMovie con userId:', userId);
    console.log('🎬 Datos de película:', movieData);
    
    const moviesRef = collection(db, 'movies');
    const newMovie = {
      ...movieData,
      userId,
      createdAt: new Date().toISOString()
    };
    
    console.log('🎬 Enviando a Firestore:', newMovie);
    
    // Agregar timeout para evitar carga infinita
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Timeout: La operación tardó más de 10 segundos')), 10000)
    );
    
    const addPromise = addDoc(moviesRef, newMovie);
    const docRef = await Promise.race([addPromise, timeoutPromise]);
    
    console.log('🎬 Película guardada exitosamente con ID:', docRef.id);
    return { id: docRef.id, ...newMovie };
  } catch (error) {
    console.warn('⚠️ addMovie con SDK falló, intento REST fallback:', error?.message || error);
    try {
      return await restAddMovie(userId, movieData);
    } catch (restError) {
      console.error('❌ Fallback REST también falló:', restError?.response?.data || restError);
      throw restError;
    }
  }
};

export const updateMovie = async (movieId, movieData) => {
  try {
    const movieRef = doc(db, 'movies', movieId);
    await updateDoc(movieRef, {
      ...movieData,
      updatedAt: new Date().toISOString()
    });
    return { id: movieId, ...movieData };
  } catch (error) {
    console.error("Error al actualizar película:", error);
    throw error;
  }
};

export const deleteMovie = async (movieId) => {
  try {
    const movieRef = doc(db, 'movies', movieId);
    await deleteDoc(movieRef);
    return { id: movieId };
  } catch (error) {
    console.error("Error al eliminar película:", error);
    throw error;
  }
};

export const getUserMovies = async (userId) => {
  try {
    const moviesRef = collection(db, 'movies');
    const q = query(moviesRef, where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    
    const movies = [];
    querySnapshot.forEach((doc) => {
      movies.push({ id: doc.id, ...doc.data() });
    });
    
    return movies;
  } catch (error) {
    console.error("Error al obtener películas del usuario:", error);
    throw error;
  }
};

export const getMovieById = async (movieId) => {
  try {
    const movieRef = doc(db, 'movies', movieId);
    const movieSnap = await getDoc(movieRef);
    
    if (movieSnap.exists()) {
      return { id: movieSnap.id, ...movieSnap.data() };
    } else {
      throw new Error("La película no existe");
    }
  } catch (error) {
    console.error("Error al obtener película por ID:", error);
    throw error;
  }
};

// Funciones para la API de OMDb
export const searchMoviesByTitle = async (title) => {
  try {
    const response = await axios.get(OMDB_API_URL, {
      params: {
        apikey: OMDB_API_KEY,
        s: title,
        type: 'movie'
      }
    });
    
    if (response.data.Response === 'True') {
      return response.data.Search;
    } else {
      return [];
    }
  } catch (error) {
    console.error("Error al buscar películas en OMDb:", error);
    throw error;
  }
};

export const getMovieDetails = async (imdbId) => {
  try {
    const response = await axios.get(OMDB_API_URL, {
      params: {
        apikey: OMDB_API_KEY,
        i: imdbId,
        plot: 'full'
      }
    });
    
    if (response.data.Response === 'True') {
      return response.data;
    } else {
      throw new Error(response.data.Error || "No se pudo obtener detalles de la película");
    }
  } catch (error) {
    console.error("Error al obtener detalles de película en OMDb:", error);
    throw error;
  }
};