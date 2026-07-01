import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  function getDashboardLink() {
    if (user?.role === 'doctor') return '/doctor-dashboard';
    if (user?.role === 'admin') return '/admin-dashboard';
    return '/patient-dashboard';
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        🏥 MediBook
      </Link>
      <div className="navbar-links">
        <Link to="/doctors">Find Doctors</Link>
        {user ? (
          <>
            <Link to={getDashboardLink()} className="nav-dashboard">
              Dashboard
            </Link>
            <span className="nav-user">Hi, {user.name.split(' ')[0]}</span>
            <button onClick={handleLogout} className="nav-logout">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-signin">Sign In</Link>
            <Link to="/signup" className="nav-signup">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
export default Navbar;