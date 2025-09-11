import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Input from '../../../../../commonClient/components/Input';
import Button from '../../../../../commonClient/components/Button/Button';
import { flowService } from '../../../../../commonClient/api/flowApi';
import styles from './style.module.scss';

const LinkToExistingConversationAction = ({ isDisabled = false, onSave, initialData = null }) => {
    const { t } = useTranslation();
    
    // initialize with existing data if in disabled mode
    const [conversationFilter, setConversationFilter] = useState(() => {
        if (initialData) {
            return {
                searchTerm: initialData.searchTerm || '',
                mainTopic: initialData.mainTopic || '',
                subTopic: initialData.subTopic || '',
                gender: initialData.gender || '',
                age: initialData.age || ''
            };
        }
        return {
            searchTerm: '',
            mainTopic: '',
            subTopic: '',
            gender: '',
            age: ''
        };
    });

    // state for search results and loading
    const [searchResults, setSearchResults] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [viewMode, setViewMode] = useState('search'); // 'search' or 'results'

    // update search term
    const handleSearchChange = (name, value) => {
        if (!isDisabled) {
            setConversationFilter(prev => ({
                ...prev,
                searchTerm: value
            }));
        }
    };

    // update main topic dropdown
    const handleMainTopicChange = (name, value) => {
        if (!isDisabled) {
            setConversationFilter(prev => ({
                ...prev,
                mainTopic: value
            }));
        }
    };

    // update sub topic dropdown
    const handleSubTopicChange = (name, value) => {
        if (!isDisabled) {
            setConversationFilter(prev => ({
                ...prev,
                subTopic: value
            }));
        }
    };

    // update gender dropdown
    const handleGenderChange = (name, value) => {
        if (!isDisabled) {
            setConversationFilter(prev => ({
                ...prev,
                gender: value
            }));
        }
    };

    // update age dropdown
    const handleAgeChange = (name, value) => {
        if (!isDisabled) {
            setConversationFilter(prev => ({
                ...prev,
                age: value
            }));
        }
    };

    // handle reset filter action
    const handleResetFilter = () => {
        if (!isDisabled) {
            setConversationFilter({
                searchTerm: '',
                mainTopic: '',
                subTopic: '',
                gender: '',
                age: ''
            });
            setSearchResults([]);
            setHasSearched(false);
            setSelectedConversation(null);
            setViewMode('search');
            console.log('Filter reset');
        }
    };

    // handle search in conversation action
    const handleSearchInConversation = async () => {
        if (!isDisabled) {
            // Basic validation
            if (!conversationFilter.searchTerm.trim()) {
                alert(t('enterSearchTerm'));
                return;
            }
            
            setIsLoading(true);
            try {
                // TODO: Server needs to support search parameter for flows
                // Currently using the existing getAllFlows endpoint
                const response = await flowService.searchFlows({
                    searchTerm: conversationFilter.searchTerm,
                    limit: 20 // TODO: Add pagination controls
                });
                
                setSearchResults(response.data?.flows || []);
                setHasSearched(true);
                setViewMode('results');
                console.log('Search completed:', response.data);
            } catch (error) {
                console.error('Search failed:', error);
                alert(t('searchError') + ': ' + error.message);
                setSearchResults([]);
            } finally {
                setIsLoading(false);
            }
        }
    };

    // handle conversation selection
    const handleConversationSelect = (conversation) => {
        if (!isDisabled) {
            setSelectedConversation(conversation);
            console.log('Selected conversation:', conversation);
        }
    };

    // handle save and continue
    const handleSaveAndContinue = () => {
        if (!isDisabled && selectedConversation) {
            if (onSave) {
                onSave({
                    type: 'linkToExistingConversation',
                    conversationId: selectedConversation.id,
                    conversationName: selectedConversation.name,
                    searchFilter: conversationFilter
                });
            }
            console.log('Saved conversation link:', selectedConversation);
        } else {
            alert(t('selectConversation'));
        }
    };

    // handle search again
    const handleSearchAgain = () => {
        if (!isDisabled) {
            setViewMode('search');
            setSelectedConversation(null);
        }
    };

    // TODO: Replace with real data from server
    const mainTopicOptions = [t('todoMainTopics')];
    const subTopicOptions = [t('todoSubTopics')];
    const genderOptions = [t('todoGenderOptions')];
    const ageOptions = [t('todoAgeRanges')];

    return (
        <div className={`${styles.formContainer} ${isDisabled ? styles.disabled : ''}`}>
            {viewMode === 'search' ? (
                // Search Form Mode
                <>
                    {/* General search field */}
                    <Input
                        label={t('conversationSubject')}
                        name="searchTerm"
                        type="text"
                        value={conversationFilter.searchTerm}
                        onChange={handleSearchChange}
                        disabled={isDisabled}
                        placeholder={t('searchPlaceholder')}
                    />

                    {/* Main Topic Dropdown */}
                    <Input
                        label={t('filterByMainTopic')}
                        name="mainTopic"
                        isDropdown={true}
                        value={conversationFilter.mainTopic}
                        onChange={handleMainTopicChange}
                        options={mainTopicOptions}
                        disabled={isDisabled}
                        placeholder={t('selectMainTopic')}
                    />
                    
                    {/* Sub Topic Dropdown */}
                    <Input
                        label={t('filterBySubTopic')}
                        name="subTopic"
                        isDropdown={true}
                        value={conversationFilter.subTopic}
                        onChange={handleSubTopicChange}
                        options={subTopicOptions}
                        disabled={isDisabled}
                        placeholder={t('selectSubTopic')}
                    />

                    <div className={styles.sectionTitle}>{t('targetAudienceSection')}</div>

                    {/* Gender Dropdown */}
                    <Input
                        label={t('filterByGender')}
                        name="gender"
                        isDropdown={true}
                        value={conversationFilter.gender}
                        onChange={handleGenderChange}
                        options={genderOptions}
                        disabled={isDisabled}
                        placeholder={t('selectGender')}
                    />

                    {/* Age Dropdown */}
                    <Input
                        label={t('filterByAge')}
                        name="age"
                        isDropdown={true}
                        value={conversationFilter.age}
                        onChange={handleAgeChange}
                        options={ageOptions}
                        disabled={isDisabled}
                        placeholder={t('selectAgeRange')}
                    />

                    {/* Search Form Buttons */}
                    {!isDisabled && (
                        <div className={styles.buttonsContainer}>
                            <Button 
                                variant="outline" 
                                onClick={handleResetFilter}
                            >
                                {t('resetFilter')}
                            </Button>
                            <Button 
                                onClick={handleSearchInConversation}
                                disabled={isLoading}
                            >
                                {isLoading ? t('searching') : t('searchConversation')}
                            </Button>
                        </div>
                    )}
                </>
            ) : (
                // Results Mode
                <>
                    <h3 className={styles.resultsTitle}>
                        {t('searchResults')} ({searchResults.length} {t('conversationsFound')})
                    </h3>
                    
                    {searchResults.length === 0 ? (
                        <div className={styles.noResults}>
                            {t('noResults')}
                        </div>
                    ) : (
                        <div className={styles.conversationsList}>
                            {searchResults.map((conversation) => (
                                <div 
                                    key={conversation.id}
                                    className={`${styles.conversationItem} ${
                                        selectedConversation?.id === conversation.id ? styles.selected : ''
                                    }`}
                                    onClick={() => handleConversationSelect(conversation)}
                                >
                                    <div className={styles.conversationName}>
                                        {conversation.name}
                                    </div>
                                    <div className={styles.conversationDetails}>
                                        <span>{conversation.topic} | {conversation.subTopic}</span>
                                        <span className={styles.audience}>{t('targetAudience')}: {conversation.audience}</span>
                                    </div>
                                    {conversation.description && (
                                        <div className={styles.conversationDescription}>
                                            {conversation.description}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Results Mode Buttons */}
                    {!isDisabled && (
                        <div className={styles.buttonsContainer}>
                            <Button 
                                variant="outline" 
                                onClick={handleSearchAgain}
                            >
                                {t('searchAgain')}
                            </Button>
                            <Button 
                                onClick={handleSaveAndContinue}
                                disabled={!selectedConversation}
                            >
                                {t('saveAndContinue')}
                            </Button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default LinkToExistingConversationAction; 