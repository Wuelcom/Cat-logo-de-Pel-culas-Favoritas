import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/layout/Navbar';
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import MovieList from './components/movies/MovieList';
import MovieForm from './components/movies/MovieForm';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-100">
          <Navbar />
          <main className="py-4">
            <Routes>
              <Route path="/" element={
                <PrivateRoute>
                  <MovieList />
                </PrivateRoute>
              } />
              <Route path="/movies/add" element={
                <PrivateRoute>
                  <MovieForm />
                </PrivateRoute>
              } />
              <Route path="/movies/edit/:id" element={
                <PrivateRoute>
                  <MovieForm />
                </PrivateRoute>
              } />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
