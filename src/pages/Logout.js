import { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import UserContext from '../UserContext';

export default function Logout() {
  const navigate = useNavigate();
  const { unsetUser, setUser } = useContext(UserContext);

  useEffect(() => {
    if (typeof unsetUser === 'function') {
      unsetUser();
    } else if (typeof setUser === 'function') {
      localStorage.removeItem('token');
      setUser({ id: null, isAdmin: null });
    }
    navigate('/login', { replace: true });
  }, []); //

  return null;
}
