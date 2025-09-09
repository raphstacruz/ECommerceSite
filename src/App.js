import { useState, useEffect, useMemo } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AppNavbar from "./components/AppNavbar";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Logout from "./pages/Logout";
import Products from "./pages/Products";
import UserContext from './UserContext';
import AdminPanel from "./pages/AdminPanel";
import './App.css';

const API = 'https://47zy1yget7.execute-api.us-west-2.amazonaws.com/production';

export default function App() {
  // 1) Initialize from localStorage (prevents logged-out flash on reload)
  const [user, setUser] = useState(() => {
    const persisted = JSON.parse(localStorage.getItem('user') || 'null');
    return persisted || { id: null, isAdmin: null };
  });
  const [authReady, setAuthReady] = useState(false);

  const unsetUser = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser({ id: null, isAdmin: null });
  };

  // 2) Hydrate on mount using token -> /users/details
  useEffect(() => {
    const t = localStorage.getItem('token');
    if (!t) {
      setAuthReady(true);
      return;
    }

    (async () => {
      try {
        const res = await fetch(`${API}/users/details`, {
          headers: { Authorization: `Bearer ${t}` }
        });
        if (!res.ok) throw new Error('Invalid token');

        const data = await res.json();
        const nextUser = { id: data.user._id, isAdmin: data.user.isAdmin };
        setUser(nextUser);
        localStorage.setItem('user', JSON.stringify(nextUser));
      } catch {
        unsetUser(); // purge bad/expired token
      } finally {
        setAuthReady(true);
      }
    })();
  }, []);

  const ctx = useMemo(() => ({ user, setUser, unsetUser, authReady, setAuthReady }), [user, authReady]);
  if (!authReady) return null; // or a spinner/skeleton

  const GuestOnly = ({ children }) => (user.id ? <Navigate to="/" replace /> : children);
  const Protected = ({ children }) => (user.id ? children : <Navigate to="/login" replace />);

  // NOTE: Your Login code navigates to "/home" — either add a /home route or change it to "/"
  const Home = () => <div className="container py-4"><h1 className="h4">Home</h1></div>;

  return (
    <UserContext.Provider value={ctx}>
      <Router>
        <AppNavbar />
        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/register"
            element={
              <GuestOnly>
                <Register />
              </GuestOnly>
            }
          />

          <Route
            path="/login"
            element={
              <GuestOnly>
                <Login />
              </GuestOnly>
            }
          />

          <Route
            path="/logout"
            element={
              <Protected>
                <Logout />
              </Protected>
            }
          />

          <Route
            path="/products"
            element={
              <Protected>
                <Products />
              </Protected>
            }
          />

          <Route
            path="/admin-dashboard"
            element={
              <Protected>
                <AdminPanel />
              </Protected>
            }
          />

          {/* catch-all */}
          {/* <Route path="*" element={<Navigate to="/" replace />} /> */}
        </Routes>
      </Router>
    </UserContext.Provider>
  );
}
