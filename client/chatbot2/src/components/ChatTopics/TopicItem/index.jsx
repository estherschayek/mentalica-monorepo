import styles from './style.module.scss';
import useChatStore from '../../../stores/chatStore';

const TopicItem = ({ topic="חרדה", onClick, disabled="false", className = "" }) => {
    return (
        <div 
            className={`${styles.topicItem} ${className}`}
            onClick={!disabled ? onClick : undefined}
            style={{ opacity: disabled ? 0.6 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}
        >
            {topic}
        </div>
    )
}

export default TopicItem;