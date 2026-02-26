import React, { useState, useRef, useEffect } from 'react';
import styles from './style.module.scss';
import Tooltip from '../Tooltip';

const Input = ({
  type = 'text',
  placeholder,
  value,
  onChange,
  label,
  options,
  isDropdown = false,
  icon,
  name,
  required = false,
  checked,
  className = '',
  tooltip,
  disabled = false,
  rightElement,
  ...rest
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const selectedValue = value || placeholder || 'בחר/י';

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // const handleChange = e => {
  //   if (type === 'checkbox') {
  //     onChange(name, e.target.checked);
  //   } else {
  //     onChange(name, e.target.value);
  //   }
  // };
  
  const handleChange = e => {
    if (type === 'checkbox') {
      onChange(name, e.target.checked);
      return;
    }
    onChange(name, e.target.value);
  };

  const handleOptionClick = (option) => {
    onChange(name, option);
    setIsOpen(false);
  };

  if (type === 'checkbox') {
    return (
      <div className={styles.checkboxWrapper}>
        <label className={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={checked}
            onChange={handleChange}
            className={styles.checkbox}
            {...rest}
          />
          <span className={styles.checkboxText}>{label}</span>
          {tooltip && <Tooltip content={tooltip} />}
        </label>
      </div>
    );
  }

  return (
    <div className={styles.inputWrapper}>
      {label && !value &&(
        <label>
          {label}
          {tooltip && <Tooltip content={tooltip} />}
        </label>
      )}
      <div className={styles.inputContainer}>
        {isDropdown ? (
          <div className={styles.selectWrapper} ref={dropdownRef}>
            <div 
              className={`${styles.customSelect} ${isOpen ? styles.open : ''} ${disabled ? styles.disabled : ''}`}
              onClick={() => !disabled && setIsOpen(!isOpen)}
            >
              <div className={styles.selectedValue}>
                {selectedValue}
              </div>
              {icon && <img src={icon} alt="" className={styles.icon} />}
            </div>
            {isOpen && (
              <div className={styles.optionsList}>
                {options?.map((option, idx) => (
                  <div
                    key={idx}
                    className={styles.option}
                    onClick={() => handleOptionClick(option)}
                  >
                    {option}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <input
            type={type}
            name={name} // ← חשוב מאוד!
            value={value}
            onChange={handleChange}
            placeholder={placeholder}
            autoComplete={rest.autoComplete} 
            className={`${styles.input} ${className}`}
            required={required}
            {...rest}
          />
          
        )}
                {rightElement && <div className={styles.rightElement}>{rightElement}</div>}

      </div>
    </div>
  );
};

export default Input;