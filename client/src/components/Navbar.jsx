
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">
        <span style={{fontSize:'2rem'}}></span> 
        <div>
          <div style={{background: 'linear-gradient(135deg, #00d4ff, #fff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>Campus Clinic</div>
          <div style={{fontSize:'0.8rem', color:'#8892b0', fontWeight:500}}>24/7 Support</div>
        </div>
      </Link>
      
      <div className="nav-links">
        {user?.role === 'student' && (
          <>
            <Link to="/student/dashboard">Dashboard</Link>
            <Link to="/student/book">Book Appointment</Link>
            <Link to="/student/records">Medical Records</Link>
            <Link to="/student/laboratory">Laboratory</Link>
            <Link to="/telemedicine">Telemedicine (Chat/Video)</Link>
          </>
        )}
        {user?.role === 'doctor' && (
          <>
            <Link to="/doctor/dashboard">Dashboard</Link>
            <Link to="/telemedicine">Telemedicine (Chat/Video)</Link>
          </>
        )}
        {user?.role === 'admin' && (
          <Link to="/admin/dashboard">Dashboard</Link>
        )}
        
        <span style={{margin:'0 24px', color:'#4a5568'}}>|</span>
        <Link to="/profile" style={{color: '#fff', fontWeight: 600, textDecoration:'none'}}>{user?.name}</Link>
        <span className="badge badge-approved" style={{marginLeft: 10}}>{user?.role}</span>
        <button onClick={handleLogout} className="btn" style={{background:'transparent', color:'#ef4444', border:'1px solid #ef4444', marginLeft: 20, padding: '8px 16px'}}>Logout</button>
      </div>
    </nav>
  );
}
