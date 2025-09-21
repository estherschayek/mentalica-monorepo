import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { MENU_ITEMS } from '../../config/menuConfig';

const logout = (navigate) => {
  sessionStorage.removeItem('access_token');
  navigate('/');
};

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeMenu, setActiveMenu] = useState(null);
  const [focusedItemIndex, setFocusedItemIndex] = useState(-1);
  const menuButtonsRef = useRef([]);
  const dropdownItemsRef = useRef([]);

  const handleLogout = () => {
    logout(navigate);
  };

  const openMenu = (index) => {
    setActiveMenu(index);
    setFocusedItemIndex(-1);
  };

  const closeMenu = () => {
    setActiveMenu(null);
    setFocusedItemIndex(-1);
  };

  const toggleMenu = (index) => {
    if (activeMenu === index) {
      closeMenu();
    } else {
      openMenu(index);
    }
  };

  const handleMenuKeyDown = (e, index) => {
    const { key } = e;

    switch (key) {
      case 'Enter':
      case ' ':
        e.preventDefault();
        toggleMenu(index);
        break;
      case 'ArrowDown':
        e.preventDefault();
        openMenu(index);
        setFocusedItemIndex(0);
        break;
      case 'ArrowUp':
        e.preventDefault();
        openMenu(index);
        setFocusedItemIndex(MENU_ITEMS[index].children.length - 1);
        break;
      case 'Escape':
        e.preventDefault();
        closeMenu();
        menuButtonsRef.current[index]?.focus();
        break;
    }
  };

  const handleDropdownKeyDown = (e, menuIndex) => {
    const { key } = e;
    const itemsCount = MENU_ITEMS[menuIndex].children.length;

    switch (key) {
      case 'ArrowDown':
        e.preventDefault();
        setFocusedItemIndex(prev => (prev + 1) % itemsCount);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setFocusedItemIndex(prev => prev <= 0 ? itemsCount - 1 : prev - 1);
        break;
      case 'Escape':
        e.preventDefault();
        closeMenu();
        menuButtonsRef.current[menuIndex]?.focus();
        break;
      case 'Tab':
        closeMenu();
        break;
    }
  };

  const handleLinkClick = () => {
    // סוגר את התפריט כשלוחצים על קישור
    closeMenu();
  };

  useEffect(() => {
    if (activeMenu !== null && focusedItemIndex >= 0) {
      const dropdownItems = dropdownItemsRef.current[activeMenu];
      if (dropdownItems && dropdownItems[focusedItemIndex]) {
        dropdownItems[focusedItemIndex].focus();
      }
    }
  }, [activeMenu, focusedItemIndex]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      // בדיקה אם הקליק היה מחוץ לכל התפריטים הפתוחים
      const isInsideDropdown = event.target.closest('.navbar__dropdown');
      const isMenuButton = event.target.closest('.navbar__menu-button');
      
      if (activeMenu !== null && !isInsideDropdown && !isMenuButton) {
        closeMenu();
      }
    };

    // השהיה קצרה כדי לאפשר לקישור להתבצע לפני סגירת התפריט
    const handleDocumentClick = (event) => {
      setTimeout(() => handleClickOutside(event), 50);
    };

    document.addEventListener('mousedown', handleDocumentClick);
    return () => document.removeEventListener('mousedown', handleDocumentClick);
  }, [activeMenu]);

  return (
    <nav className="navbar">
      <div className="navbar__container">
        <Link to="/dashboard" className="navbar__logo">
          Mentalica Admin
        </Link>

        <div className="navbar__menu">
          {MENU_ITEMS.map((menuItem, index) => (
            <div key={index} className="navbar__dropdown">
              <button
                ref={el => menuButtonsRef.current[index] = el}
                onClick={() => toggleMenu(index)}
                onKeyDown={(e) => handleMenuKeyDown(e, index)}
                className={`navbar__menu-button ${
                  activeMenu === index ? 'navbar__menu-button--active' : ''
                }`}
                aria-haspopup="true"
                aria-expanded={activeMenu === index}
                aria-controls={`dropdown-${index}`}
              >
                {menuItem.title} ▼
              </button>

              {activeMenu === index && (
                <div
                  id={`dropdown-${index}`}
                  className="navbar__dropdown-menu"
                  role="menu"
                  aria-labelledby={`menu-button-${index}`}
                  onKeyDown={(e) => handleDropdownKeyDown(e, index)}
                >
                  {menuItem.children.map((child, childIndex) => (
                    <Link
                      key={childIndex}
                      ref={el => {
                        if (!dropdownItemsRef.current[index]) {
                          dropdownItemsRef.current[index] = [];
                        }
                        dropdownItemsRef.current[index][childIndex] = el;
                      }}
                      to={child.path}
                      onClick={handleLinkClick}
                      className={`navbar__dropdown-item ${
                        location.pathname === child.path ? 'navbar__dropdown-item--active' : ''
                      } ${
                        focusedItemIndex === childIndex ? 'navbar__dropdown-item--focused' : ''
                      }`}
                      role="menuitem"
                      tabIndex={focusedItemIndex === childIndex ? 0 : -1}
                    >
                      {child.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}

          <button
            onClick={handleLogout}
            className="navbar__logout-button"
          >
            התנתקות
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;