import logo from './logo.svg';
import './App.css';
import EventCountdownApp from './components/events';
import Login from "./components/login"
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/protectedroute';

function App() {
  return (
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
  );
}

export default App;
