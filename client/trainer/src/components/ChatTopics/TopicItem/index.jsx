import styles from './style.module.scss';
const TopicItem = ({ topic="חרדה" }) => {
    return (
        <div className={styles.topicItem}>
            {topic}
        </div>
    )
}

export default TopicItem;