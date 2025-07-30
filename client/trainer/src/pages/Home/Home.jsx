import { Link } from 'react-router-dom';
import styles from './style.module.scss';

const Home = () => {
  return (
    <div className={styles.home}>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>Mentalica</h1>
          <p className={styles.subtitle}>Work in progress</p>
        </header>
        <h2>גישה מהירה לעמודים שהושלמו</h2>
        <main className={styles.navigation}>
          <Link to="/flow-builder" className={styles.navItem}>
            <h3>בניית נתב שיחה</h3>
          </Link>
          
          <Link to="/login" className={styles.navItem}>
            <h3>התחברות/הרשמת מומחים</h3>
          </Link>

          <Link to="/tests" className={styles.navItem}>
            <h3>אזור טסטים</h3>
          </Link>
        </main>
      </div>
    </div>
  );
};

export default Home; 