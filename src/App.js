import logo from './logo.svg';
import './App.css';
import EventCountdownApp from './components/events';
import Login from "./components/login"
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/protectedroute';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <>
    <Toaster 
        position="top-right"
        reverseOrder={false}
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#4ade80',
              secondary: '#fff',
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route
          path="/events"
          element={
            <ProtectedRoute>
              <EventCountdownApp />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
    </>
  );
}

export default App;
