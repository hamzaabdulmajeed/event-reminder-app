import React, {useState, useEffect} from 'react';
import { Calendar, LogOut } from 'lucide-react';
import { useNavigate } from "react-router-dom";
import { logout, getUserProfile } from "../config/firebase/firebaseMethod";
import { getAuth, onAuthStateChanged } from "firebase/auth";

function Navbar() {
const navigate = useNavigate()
 const auth = getAuth();
  const [userProfile, setUserProfile] = useState({
    fullName: "Loading...",
    email: "Loading..."
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const profile = await getUserProfile(user.uid);
          if (profile) {
            setUserProfile({
              fullName: profile.fullName,
              email: user.email
            });
          } else {
            setUserProfile({
              fullName: user.email.split('@')[0],
              email: user.email
            });
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
          setUserProfile({
            fullName: user.email.split('@')[0],
            email: user.email
          });
        }
      }
    });

    return () => unsubscribe();
  }, [auth]);


  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");  
    } catch (error) {
      console.error("Logout failed: ", error);
    }
  };   
   
    
  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                <div className="flex items-center space-x-3">
                  <Calendar className="w-8 h-8 text-purple-600" />
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                    Event Countdown
                  </h1>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{userProfile.fullName}</p>
                    <p className="text-xs text-gray-500">{userProfile.email}</p>
                  </div>
                  <button
                    className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                    title="Logout"
                    onClick={handleLogout}
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </nav>
  )
}

export default Navbar
