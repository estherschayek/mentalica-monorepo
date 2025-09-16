import styles from './style.module.scss';
//this button has outline and primary option. the outline option show 
// only border and background color.
const Button = ({ children, variant = 'primary', onClick, className, disabled = false }) => {
  return (
    <button 
      className={`${styles.button} ${styles[variant]} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default Button;
