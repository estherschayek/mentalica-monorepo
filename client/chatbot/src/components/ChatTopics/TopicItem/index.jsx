import styles from './style.module.scss';
import useChatStore from '../../../../stores/chatStore';

const TopicItem = ({ topic="חרדה", className = "" }) => {
    const { setSelectedTopic, getField } = useChatStore();
    const selectedTopic = getField('selectedTopic');
    
    const isSelected = selectedTopic === topic;
    
    const handleClick = () => {
        setSelectedTopic(topic);
    };

    return (
        <div 
            className={`${styles.topicItem} ${className} ${isSelected ? styles.selected : ''}`}
            onClick={handleClick}
        >
            {topic}
        </div>
    )
}

export default TopicItem;