import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const logout = (navigate) => {
  sessionStorage.removeItem('access_token');
  navigate('/');
};

const MENU_ITEMS = [
  {
    title: 'נתונים קבועים',
    children: [
      { title: 'מטפלים', path: '/therapists' },
      { title: 'ארגונים וקהילות', path: '/organizations' },
      { title: 'סוגי פעולות', path: '/action-types' },
      { title: 'שפות', path: '/languages' },
      { title: 'מגדרים', path: '/genders' },
      { title: 'סיבות ביטול', path: '/cancel-reasons' },
      { title: 'משתמשים ארגוניים', path: '/org-users' },
    ]
  },
  {
    title: 'טקסטים קבועים',
    children: [
      { title: 'ניהול טקסטים', path: '/fixed-texts' },
    ]
  },
  {
    title: 'נתונים סטטיסטיים',
    children: [
      { title: 'סטטיסטיקות המערכת', path: '/statistics' },
    ]
  },
];

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeMenu, setActiveMenu] = useState(null);

  const handleLogout = () => {
    logout(navigate);
  };

  const toggleMenu = (index) => {
    setActiveMenu(activeMenu === index ? null : index);
  };

  return (
    <nav style={{
      backgroundColor: '#2c3e50',
      color: 'white',
      padding: '1rem',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        {/* Logo */}
        <Link 
          to="/dashboard" 
          style={{
            color: 'white',
            textDecoration: 'none',
            fontSize: '1.5rem',
            fontWeight: 'bold'
          }}
        >
          Mentalica Admin
        </Link>

        {/* Main Menu */}
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          {MENU_ITEMS.map((menuItem, index) => (
            <div key={index} style={{ position: 'relative' }}>
             <button
  onClick={() => toggleMenu(index)}
  style={{
    backgroundColor: activeMenu === index ? '#34495e' : 'transparent',
    color: 'white',
    border: 'none',
    cursor: 'pointer',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    fontSize: '1rem',
    transition: 'background-color 0.3s'
  }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#34495e'}
                onMouseLeave={(e) => e.target.style.backgroundColor = activeMenu === index ? '#34495e' : 'transparent'}
              >
                {menuItem.title} ▼
              </button>

              {/* Dropdown Menu */}
              {activeMenu === index && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: '0',
                  backgroundColor: 'white',
                  minWidth: '250px',
                  boxShadow: '0 8px 16px rgba(0,0,0,0.2)',
                  zIndex: 1000,
                  borderRadius: '4px',
                  overflow: 'hidden',
                  marginTop: '0.5rem'
                }}>
                  {menuItem.children.map((child, childIndex) => (
                    <Link
                      key={childIndex}
                      to={child.path}
                      onClick={() => setActiveMenu(null)}
                      style={{
                        display: 'block',
                        padding: '12px 16px',
                        color: '#333',
                        textDecoration: 'none',
                        borderBottom: childIndex < menuItem.children.length - 1 ? '1px solid #eee' : 'none',
                        backgroundColor: location.pathname === child.path ? '#f8f9fa' : 'transparent',
                        transition: 'background-color 0.3s'
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = location.pathname === child.path ? '#f8f9fa' : 'transparent'}
                    >
                      {child.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            style={{
              backgroundColor: '#e74c3c',
              color: 'white',
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '1rem',
              transition: 'background-color 0.3s'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#c0392b'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#e74c3c'}
          >
            התנתקות
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;