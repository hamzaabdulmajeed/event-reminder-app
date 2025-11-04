import React, {useState, useEffect} from 'react'
import { Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { login, register } from "../config/firebase/firebaseMethod";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import toast from 'react-hot-toast';

function Login() {

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true)
  const navigate = useNavigate();
  const auth = getAuth();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        navigate("/events");
      }
      setCheckingAuth(false);
    });

    return () => unsubscribe();
  }, [auth, navigate]);

  const signIn = async () => {
    if (!email || !password) {
      toast.error("Please fill in both email and password fields.");
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password);
      setIsLoggedIn(true);
      setEmail("");
      setPassword("");
      navigate("/events");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async () => {
    if (!email || !password) {
      toast.error("Please fill in both email and password fields.");
      return;
    }

    if (isSignUp && !fullName) {
      toast.error("Please fill in your full name.");
      return;
    }

    setIsLoading(true);
    try {
      await register(email, password, fullName);
      setEmail("");
      setPassword("");
      setFullName("");
      setIsSignUp(false);
      navigate("/events");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700">
        <div className="text-white text-xl font-semibold">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black opacity-20"></div>
      
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-8 text-white text-center">
            <div className="flex items-center justify-center mb-4">
              <Calendar className="w-12 h-12" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Event Countdown</h1>
            <p className="text-purple-100">Never miss an important moment</p>
          </div>

          <div className="p-8">
            <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setIsSignUp(false)}
                className={`flex-1 py-2 rounded-md font-medium transition-all ${
                  !isSignUp ? 'bg-white shadow text-purple-600' : 'text-gray-600'
                }`}
              >
                Login
              </button>
              <button
                onClick={() => setIsSignUp(true)}
                className={`flex-1 py-2 rounded-md font-medium transition-all ${
                  isSignUp ? 'bg-white shadow text-purple-600' : 'text-gray-600'
                }`}
              >
                Sign Up
              </button>
            </div>

            <div className="space-y-3">
              {isSignUp && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                    placeholder="John Doe"
                  />
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="button"
                onClick={isSignUp ? signUp : signIn}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? 'Processing...' : (isSignUp ? 'Create Account' : 'Sign In')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login