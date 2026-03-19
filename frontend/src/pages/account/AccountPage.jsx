import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './AccountPages.module.css';

export default function AccountPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div>
      <div className="page-header">
        <h1>Account</h1>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className={styles.profileInfo}>
          <div className={styles.avatar}>
            {user?.first_name?.[0]}{user?.last_name?.[0]}
          </div>
          <div>
            <h2 className={styles.name}>{user?.first_name} {user?.last_name}</h2>
            <p className={styles.email}>{user?.email}</p>
          </div>
        </div>
      </div>

      <div className={styles.menu}>
        <Link to="/account/edit" className={`card ${styles.menuItem}`}>
          <span>Edit Profile</span>
          <span className={styles.arrow}>&rarr;</span>
        </Link>
        <Link to="/account/change-password" className={`card ${styles.menuItem}`}>
          <span>Change Password</span>
          <span className={styles.arrow}>&rarr;</span>
        </Link>
        <Link to="/cards" className={`card ${styles.menuItem}`}>
          <span>Saved Cards</span>
          <span className={styles.arrow}>&rarr;</span>
        </Link>
      </div>

      <button className="btn btn-secondary btn-block" style={{ marginTop: 24 }} onClick={handleLogout}>
        Log out
      </button>
    </div>
  );
}
