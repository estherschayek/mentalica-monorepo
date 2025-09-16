import TextBubble from '../../TextBubble';
import styles from './style.module.scss';

const AskAIAction = ({ response }) => {
    return (
        <div className={styles.askAIAction}>
            <TextBubble text={response} senderType="bot" />
            <div className={styles.source}>מקור: ChatGPT</div>
        </div>
    )
}

export default AskAIAction;