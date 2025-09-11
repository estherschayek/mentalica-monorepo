import styles from './style.module.scss';
import nextPrevIcon from '../../../../commonClient/assets/nextPrev.svg';
import saveIcon from '../../../../commonClient/assets/save.svg';
import { useTranslation } from 'react-i18next';
import { formatDate } from '../../../../commonClient/utils/date';

const SubHeader = ({ conversationName, lastUpdated, description, topic, subTopic, currentStep, audience, onNext, onPrev, onSave, isPending, error, success, canNavigatePrev, canNavigateNext }) => {
    const { t } = useTranslation();

    //TODO: display the exact content of the conversation actions
    const handleNext = () => {
        onNext();
    }

    const handlePrev = () => {
        onPrev();
    }

    //TODO: add the save functionality
    const handleSave = () => {
        onSave();
    }

    return (
        <div className={styles.subHeader}>
            <div className={styles.conversationDetailsContainer}>
                <div className={styles.conversationName}>
                    {conversationName}
                </div>
                <div className={styles.conversationDetails}>
                    {description}, {topic}, {subTopic}, {audience}
                </div>
                <div className={styles.lastUpdated}>
                    {t('lastUpdated')} {formatDate(lastUpdated)}
                </div>
            </div>
            <div className={styles.navigation}>
                <button onClick={handlePrev} className={styles.prevButton} disabled={!canNavigatePrev}>
                     <img className={styles.nextIcon} src={nextPrevIcon} alt="previous" />
                    {t('previousSection')}                   
                </button>
                <button onClick={handleNext} className={styles.nextButton} disabled={!canNavigateNext}>
                    <img className={styles.prevIcon} src={nextPrevIcon} alt="next" />
                    {t('nextSection')}
                </button>
                {currentStep}
                <button onClick={handleSave} className={styles.saveButton} disabled={isPending}>
                    <img className={styles.saveIcon} src={saveIcon} alt="save" />
                    {isPending ? t('saving') || 'שומר...' : t('save')}
                </button>
                {error && <div className={styles.errorMessage}>{error}</div>}
                {success && <div className={styles.successMessage}>{success}</div>}
            </div>
        </div>
    );
}

export default SubHeader;