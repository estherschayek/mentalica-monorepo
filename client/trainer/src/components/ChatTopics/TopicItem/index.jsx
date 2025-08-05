import styles from './style.module.scss';
const TopicItem = ({ topic="חרדה", className = "" }) => {
    return (
        <div className={`${styles.topicItem} ${className}`}>
            {topic}
        </div>
    )
}

export default TopicItem;