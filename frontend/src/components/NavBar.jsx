import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { customer, logout } = useAuth();

  return (
    <header className="topbar">
      <NavLink className="brand" to={customer ? '/my-parcels' : '/'}>
        <span className="brand-mark">S</span>
        <span>swift<span className="brand-accent">parcel</span></span>
      </NavLink>
      <nav className="nav-links" aria-label="Main navigation">
        {customer ? (
          <>
            <NavLink to="/book">Book a parcel</NavLink>
            <NavLink to="/my-parcels">My parcels</NavLink>
            {customer.role === 'agent' && <NavLink to="/agent">Agent panel</NavLink>}
            <span className="user-name">{customer.name}</span>
            <button className="text-button" type="button" onClick={logout}>Sign out</button>
          </>
        ) : <NavLink to="/">Sign in</NavLink>}
      </nav>
    </header>
  );
}
