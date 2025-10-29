import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import DropDown from '@commonClient/components/DropDown';
import Input from '@commonClient/components/Input';
import Button from '@commonClient/components/Button/Button';
import styles from './style.module.scss';
import circleIcon from '@commonClient/assets/circle.svg';
import { flowService } from '@commonClient/api/flowApi';
import Tooltip from '@commonClient/components/Tooltip';

const AddNewFlow = ({ onToggleForm, onFlowCreated, onFlowSelected }) => {
    const { t } = useTranslation();
    // Initial form state
    const initialFormState = {
        conversationName: '',
        mainTopic: '',
        subTopic: '',
        gender: '',
        ageRange: ''
    };
    
    const [formData, setFormData] = useState(initialFormState);

    const [searchFormData, setSearchFormData] = useState({
        searchTerm: '',
        mainTopic: '',
        subTopic: '',
        gender: '',
        age: ''
    });

    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    const [selectedMainTopic, setSelectedMainTopic] = useState('');
    const [selectedSearchMainTopic, setSelectedSearchMainTopic] = useState('');
    
    // State for user's conversations
    const [userConversations, setUserConversations] = useState([]);
    const [loadingConversations, setLoadingConversations] = useState(false);
    const [conversationsError, setConversationsError] = useState(null);
    
    // State for managing dropdown visibility
    const [dropdownState, setDropdownState] = useState({
        createNewFlow: true,
        myConversations: false,
        searchConversations: false
    });

    const toggleDropdown = (key) => {
        setDropdownState(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    // Load user conversations when component mounts
    useEffect(() => {
        const loadUserConversations = async () => {
            setLoadingConversations(true);
            setConversationsError(null);
            try {
                const response = await flowService.getUserFlows();
                if (response.success) {
                    setUserConversations(response.data || []);
                } else {
                    setConversationsError(response.message || 'שגיאה בטעינת השיחות');
                }
            } catch (error) {
                setConversationsError('שגיאה בטעינת השיחות שלך');
            } finally {
                setLoadingConversations(false);
            }
        };

        loadUserConversations();
    }, []);

    // Handle conversation selection
    const handleConversationSelect = (conversation) => {
        if (onFlowSelected) {
            onFlowSelected(conversation);
        }
    };

    const mainTopics = [
        t('topics.psychology'),
        t('topics.personalTraining'),
        t('topics.alternativeTherapy'),
        t('topics.nutritionConsulting'),
        t('topics.professionalConsulting'),
        t('topics.organizationalConsulting'),
        t('topics.topicNotFound')
    ];

    const getSubTopics = (mainTopic) => {
        const subTopicsMap = {
            [t('topics.psychology')]: [
                t('subTopics.psychology.anxiety'),
                t('subTopics.psychology.depression'),
                t('subTopics.psychology.stress'),
                t('subTopics.psychology.trauma'),
                t('subTopics.psychology.therapy'),
                t('subTopics.psychology.personalDevelopment')
            ],
            [t('topics.personalTraining')]: [
                t('subTopics.personalTraining.fitness'),
                t('subTopics.personalTraining.nutrition'),
                t('subTopics.personalTraining.motivation'),
                t('subTopics.personalTraining.goalSetting'),
                t('subTopics.personalTraining.lifestyle'),
                t('subTopics.personalTraining.sports')
            ],
            [t('topics.alternativeTherapy')]: [
                t('subTopics.alternativeTherapy.acupuncture'),
                t('subTopics.alternativeTherapy.massage'),
                t('subTopics.alternativeTherapy.herbs'),
                t('subTopics.alternativeTherapy.meditation'),
                t('subTopics.alternativeTherapy.energy'),
                t('subTopics.alternativeTherapy.holistic')
            ],
            [t('topics.nutritionConsulting')]: [
                t('subTopics.nutritionConsulting.dietPlanning'),
                t('subTopics.nutritionConsulting.weightLoss'),
                t('subTopics.nutritionConsulting.healthyEating'),
                t('subTopics.nutritionConsulting.supplements'),
                t('subTopics.nutritionConsulting.allergies'),
                t('subTopics.nutritionConsulting.sportsNutrition')
            ],
            [t('topics.professionalConsulting')]: [
                t('subTopics.professionalConsulting.careerDevelopment'),
                t('subTopics.professionalConsulting.jobSearch'),
                t('subTopics.professionalConsulting.interviews'),
                t('subTopics.professionalConsulting.skills'),
                t('subTopics.professionalConsulting.leadership'),
                t('subTopics.professionalConsulting.workLifeBalance')
            ],
            [t('topics.organizationalConsulting')]: [
                t('subTopics.organizationalConsulting.management'),
                t('subTopics.organizationalConsulting.teamBuilding'),
                t('subTopics.organizationalConsulting.processes'),
                t('subTopics.organizationalConsulting.strategy'),
                t('subTopics.organizationalConsulting.communication'),
                t('subTopics.organizationalConsulting.change')
            ],
            [t('topics.topicNotFound')]: [
                // No sub-topics for "topic not found" option
            ]
        };
        return subTopicsMap[mainTopic] || [];
    };

    const genderOptions = [
        t('genderOptions.male'),
        t('genderOptions.female'),
        t('genderOptions.other'),
        t('genderOptions.preferNotToSay')
    ];

    const ageRangeOptions = [
        t('ageRanges.under18'),
        t('ageRanges.18-25'),
        t('ageRanges.26-35'),
        t('ageRanges.36-45'),
        t('ageRanges.46-55'),
        t('ageRanges.56-65'),
        t('ageRanges.over65')
    ];

    // No longer need useFlowActions here - flow creation moved to FlowBuilder

    // Validation function to check if all required fields are filled
    const isFormValid = () => {
        const isBasicInfoValid = formData.conversationName.trim() !== '' &&
                                formData.mainTopic.trim() !== '' &&
                                formData.gender.trim() !== '' &&
                                formData.ageRange.trim() !== '';
        
        // Special case: if "topic not found" is selected, don't require sub-topic
        if (formData.mainTopic === t('topics.topicNotFound')) {
            return isBasicInfoValid;
        }
        
        // For regular topics, require sub-topic as well
        return isBasicInfoValid && formData.subTopic.trim() !== '';
    };

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));

        // Reset sub-topic when main topic changes
        if (field === 'mainTopic') {
            setSelectedMainTopic(value);
            setFormData(prev => ({
                ...prev,
                subTopic: ''
            }));
            
            // Handle special case for "topic not found" option
            if (value === t('topics.topicNotFound')) {
                // TODO: Implement special functionality for topic not found
            }
        }
    };

    const handleSearchInputChange = (field, value) => {
        setSearchFormData(prev => ({
            ...prev,
            [field]: value
        }));
        // TODO: If you want to auto-suggest or fetch options from server, implement here
        if (field === 'mainTopic') {
            setSelectedSearchMainTopic(value);
            setSearchFormData(prev => ({
                ...prev,
                subTopic: ''
            }));
        }
    };

    const handleSearchConversation = async () => {
        // Perform server search using flowService.searchConversations
        setIsSearching(true);
        setHasSearched(false);
        try {
            const params = {
                searchTerm: searchFormData.searchTerm,
                mainTopic: searchFormData.mainTopic,
                subTopic: searchFormData.subTopic,
                gender: searchFormData.gender,
                age: searchFormData.age,
                page: 1,
                limit: 50
            };
            const result = await flowService.searchConversations(params);
            // server returns { data: conversations, page, limit } per backend change
            const data = result?.data || result || [];
            setSearchResults(Array.isArray(data) ? data : (data.data || data));
            setHasSearched(true);
        } catch (err) {
            console.error('Search failed:', err);
            alert(t('searchError') + ': ' + (err.message || ''));
            setSearchResults([]);
            setHasSearched(true);
        } finally {
            setIsSearching(false);
        }
    };

    const handleSelectConversation = (conversation) => {
        // Fill the create form with selected conversation's basic metadata
        setFormData(prev => ({
            ...prev,
            conversationName: conversation.topic || prev.conversationName,
            mainTopic: conversation.topic || prev.mainTopic,
            subTopic: conversation.subtopic || prev.subTopic
        }));
        // Optionally close the search dropdown
        setDropdownState(prev => ({ ...prev, searchConversations: false }));
    };

    const handleResetSearchFilter = () => {
        // TODO: Reset search filter fields and optionally clear search results
        setSearchFormData({
            searchTerm: '',
            mainTopic: '',
            subTopic: '',
            gender: '',
            age: ''
        });
        setSelectedSearchMainTopic('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        // Pass form data directly to parent component (FlowBuilder)
        // FlowBuilder will handle the flow creation with proper user authentication
        onFlowCreated(formData);
    };

    const handleCancel = () => {
        // Clear the form
        setFormData(initialFormState);
        setSelectedMainTopic('');
        
        if (onToggleForm) {
            onToggleForm();
        }
    };

    return (
        <div className={styles.container}>
            <form className={styles.signupForm} onSubmit={handleSubmit}>
                <DropDown 
                    title={t('createNewConversation')}
                    open={dropdownState.createNewFlow}
                    onToggle={() => toggleDropdown('createNewFlow')}
                >
                    <div className={styles.inputGroup}>
                        <Input
                            type="text"
                            label={t('conversationName')}
                            value={formData.conversationName}
                            onChange={handleInputChange}
                            name="conversationName"
                            required
                        />

                        <Input
                            isDropdown
                            label={t('mainTopic')}
                            value={formData.mainTopic}
                            onChange={handleInputChange}
                            name="mainTopic"
                            options={mainTopics}
                            placeholder={t('mainTopic')}
                            icon={circleIcon}
                            required
                        />

                        <Input
                            isDropdown
                            label={t('subTopic')}
                            value={formData.subTopic}
                            onChange={handleInputChange}
                            name="subTopic"
                            options={getSubTopics(selectedMainTopic)}
                            placeholder={
                                !selectedMainTopic 
                                    ? t('selectMainTopicFirst') 
                                    : selectedMainTopic === t('topics.topicNotFound')
                                        ? 'לא רלוונטי עבור אופציה זו'
                                        : t('subTopic')
                            }
                            icon={circleIcon}
                            disabled={!selectedMainTopic || selectedMainTopic === t('topics.topicNotFound')}
                        />

                        <Input
                            isDropdown
                            label={t('gender')}
                            value={formData.gender}
                            onChange={handleInputChange}
                            name="gender"
                            options={genderOptions}
                            placeholder={t('gender')}
                            icon={circleIcon}
                            required
                        />

                        <Input
                            isDropdown
                            label={t('ageRange')}
                            value={formData.ageRange}
                            onChange={handleInputChange}
                            name="ageRange"
                            options={ageRangeOptions}
                            placeholder={t('ageRange')}
                            icon={circleIcon}
                            required
                        />
                    </div>

                    <div className={styles.buttonGroup}>
  
                        <Button 
                            variant="outline" 
                            onClick={handleCancel}
                            className={styles.cancelButton}
                        >
                            {t('cancel')}
                        </Button>
                        <Button 
                            variant="primary" 
                            onClick={handleSubmit}
                            className={styles.submitButton}
                            disabled={!isFormValid()}
                        >
                            {t('createConversation')}
                        </Button>
                    </div>
                </DropDown>

                <DropDown 
                    title={t('myConversations')}
                    open={dropdownState.myConversations}
                    onToggle={() => toggleDropdown('myConversations')}
                >
                    <div className={styles.inputGroup}>
                        {loadingConversations ? (
                            <div className={styles.loadingMessage}>
                                <p>טוען את השיחות שלך...</p>
                            </div>
                        ) : conversationsError ? (
                            <div className={styles.errorMessage}>
                                <p>{conversationsError}</p>
                            </div>
                        ) : userConversations.length > 0 ? (
                            <div className={styles.conversationsList}>
                                {userConversations.map((conversation) => (
                                    <div 
                                        key={conversation._id} 
                                        className={styles.conversationItem}
                                        onClick={() => handleConversationSelect(conversation)}
                                    >
                                        <div className={styles.conversationHeader}>
                                            <h4 className={styles.conversationName}>
                                                {conversation.name}
                                            </h4>
                                            <span className={styles.conversationDate}>
                                                {new Date(conversation.lastUpdated).toLocaleDateString('he-IL')}
                                            </span>
                                        </div>
                                        <p className={styles.conversationDescription}>
                                            {conversation.description}
                                        </p>
                                        <div className={styles.conversationTags}>
                                            <span className={styles.tag}>{conversation.topic}</span>
                                            {conversation.subTopic && (
                                                <span className={styles.tag}>{conversation.subTopic}</span>
                                            )}
                                            {conversation.audience && (
                                                <span className={styles.tag}>{conversation.audience}</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className={styles.noConversationsMessage}>
                                <p>עדיין לא יצרת שיחות. התחל ליצור את השיחה הראשונה שלך!</p>
                            </div>
                        )}
                    </div>
                </DropDown>

                <DropDown 
                    title={
                        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {t('searchConversation')}
                            <Tooltip content={"יש לך אפשרות להוסיף נתבי שיחות שחוברו על ידי מומחים אחרים לשיחה שלך בהסתעפויות המתאימות. שם המומחה שחיבר את השיחה יופיע בתחילת כל שיחה ב-Chatbot"} />
                        </span>
                    }
                    open={dropdownState.searchConversations}
                    onToggle={() => toggleDropdown('searchConversations')}
                >
                    <div className={styles.inputGroup}>
                        <Input
                            type="text"
                            label={t('conversationSubject')}
                            value={searchFormData.searchTerm}
                            onChange={handleSearchInputChange}
                            name="searchTerm"
                            placeholder={t('searchPlaceholder')}
                        />

                        <Input
                            isDropdown
                            label={t('filterByMainTopic')}
                            value={searchFormData.mainTopic}
                            onChange={handleSearchInputChange}
                            name="mainTopic"
                            options={mainTopics}
                            placeholder={t('selectMainTopic')}
                            icon={circleIcon}
                        />

                        <Input
                            isDropdown
                            label={t('filterBySubTopic')}
                            value={searchFormData.subTopic}
                            onChange={handleSearchInputChange}
                            name="subTopic"
                            options={getSubTopics(selectedSearchMainTopic)}
                            placeholder={selectedSearchMainTopic ? t('selectSubTopic') : t('selectMainTopicFirst')}
                            icon={circleIcon}
                            disabled={!selectedSearchMainTopic}
                        />

                        <div className={styles.sectionTitle}>{t('targetAudienceSection')}</div>

                        <Input
                            isDropdown
                            label={t('filterByGender')}
                            value={searchFormData.gender}
                            onChange={handleSearchInputChange}
                            name="gender"
                            options={genderOptions}
                            placeholder={t('selectGender')}
                            icon={circleIcon}
                        />

                        <Input
                            isDropdown
                            label={t('filterByAge')}
                            value={searchFormData.age}
                            onChange={handleSearchInputChange}
                            name="age"
                            options={ageRangeOptions}
                            placeholder={t('selectAgeRange')}
                            icon={circleIcon}
                        />
                    </div>

                    <div className={styles.buttonGroup}>
                        <Button 
                            variant="outline" 
                            onClick={handleResetSearchFilter}
                            className={styles.resetButton}
                        >
                            {t('resetFilter')}
                        </Button>
                        <Button 
                            variant="primary" 
                            onClick={handleSearchConversation}
                            className={styles.searchButton}
                        >
                            {t('searchConversationButton')}
                        </Button>
                    </div>
                    {hasSearched && (
                        <div className={styles.searchResults}>
                            {isSearching ? (
                                <div>{t('searching') || 'מחפש...'}</div>
                            ) : searchResults.length === 0 ? (
                                <div>{t('noResults') || 'לא נמצאו תוצאות'}</div>
                            ) : (
                                <div className={styles.resultsList}>
                                    {searchResults.map((conv) => (
                                        <div key={conv._id || conv.id} className={styles.resultItem}>
                                            <div className={styles.resultTitle}>{conv.topic} {conv.subtopic ? ` - ${conv.subtopic}` : ''}</div>
                                            {conv.content && <div className={styles.resultSnippet}>{conv.content.substring(0, 200)}{conv.content.length > 200 ? '...' : ''}</div>}
                                            <div style={{ marginTop: 8 }}>
                                                <Button onClick={() => handleSelectConversation(conv)} variant="outline">{t('select') || 'בחר'}</Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </DropDown>
            </form>
        </div>
    );
};

export default AddNewFlow;