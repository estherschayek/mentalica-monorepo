import styles from './style.module.scss';
import arrowIcon from "../../assets/arrow.svg";

const DropDown = ({ title = "כותרת", children, open, onToggle }) => {
    return (
        <div>
            {open ? (
                <>
                    <div className={`${styles.title} ${styles.opened}`} onClick={onToggle}>
                        <img 
                            src={arrowIcon} 
                            alt="חץ" 
                            height={12} 
                            className={styles.arrowIcon}
                        />
                        {title}
                    </div>
                    <div className={styles.openedContent}>
                        {children}
                    </div>
                </>
            ) : (
                <div className={styles.title} onClick={onToggle}>
                    <img 
                        src={arrowIcon} 
                        alt="חץ"  
                        height={12} 
                        className={styles.arrowIcon}
                    />
                    {title}
                </div>
            )}
        </div>
    );
}

export default DropDown;
