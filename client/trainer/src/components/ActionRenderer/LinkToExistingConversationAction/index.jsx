import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Input from '@commonClient/components/Input';
import Button from '@commonClient/components/Button/Button';
import { flowService } from '@commonClient/api/flowApi';
import styles from './style.module.scss';

const LinkToExistingConversationAction = ({ isDisabled = false, onSave, value, onChange, isReadOnly = false }) => {
    const { t } = useTranslation();
    
    // Form data state
    const [formData, setFormData] = useState({
        topics: [],
        genders: [],
        ages: []
    });
    const [loadingFormData, setLoadingFormData] = useState(true);

    // Initialize with existing data if available
    const [conversationFilter, setConversationFilter] = useState(() => {
        if (value) {
            return {
                mainTopic: value.mainTopic || value.topic || '',
                subTopic: value.subTopic || value.subtopic || '',
                gender: value.gender || '',
                age: value.age || ''
            };
        }
        return {
            mainTopic: '',
            subTopic: '',
            gender: '',
            age: ''
        };
    });

    // Load linked flow details
    const loadLinkedFlow = async (flowId) => {
        try {
            setLoadingLinkedFlow(true);
            const flow = await flowService.getFlow(flowId);
            setLinkedFlow(flow.data);
        } catch (error) {
            console.error('Error loading linked flow:', error);
            setLinkedFlow(null);
        } finally {
            setLoadingLinkedFlow(false);
        }
    };

    // Sync with value prop when it changes
    useEffect(() => {
        if (value) {
            setConversationFilter({
                mainTopic: value.mainTopic || value.topic || '',
                subTopic: value.subTopic || value.subtopic || '',
                gender: value.gender || '',
                age: value.age || ''
            });
            
            // If we have a flowId, load the flow details for display
            if (value.flowId && isReadOnly) {
                loadLinkedFlow(value.flowId);
            } else if (value.flowId) {
                // In edit mode, we might already have the flow info
                setSelectedFlow({ id: value.flowId, name: value.flowName || '' });
                // Also set viewMode to show the selected flow
                setViewMode('results');
                setSearchResults([{ id: value.flowId, name: value.flowName, ...value }]);
            }
        }
    }, [value, isReadOnly]);

    // State for search results and loading
    const [searchResults, setSearchResults] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [selectedFlow, setSelectedFlow] = useState(null);
    const [linkedFlow, setLinkedFlow] = useState(null);
    const [loadingLinkedFlow, setLoadingLinkedFlow] = useState(false);
    const [viewMode, setViewMode] = useState('search'); // 'search' or 'results'

    // Fetch form data on mount
    useEffect(() => {
        const fetchFormData = async () => {
            try {
                setLoadingFormData(true);
                const response = await flowService.getFlowLinkFormData();
                if (response.success && response.data) {
                    setFormData({
                        topics: response.data.topics || [],
                        genders: response.data.genders || [],
                        ages: response.data.ages || []
                    });
                }
            } catch (error) {
                console.error('Error fetching form data:', error);
            } finally {
                setLoadingFormData(false);
            }
        };
        fetchFormData();
    }, []);

    // Get subTopics for selected main topic
    const getSubTopicsForTopic = () => {
        if (!conversationFilter.mainTopic || !formData.topics || formData.topics.length === 0) {
            return [];
        }
        const selectedTopic = formData.topics.find(t => t.topic === conversationFilter.mainTopic);
        if (!selectedTopic) return [];
        return Array.isArray(selectedTopic.subTopics) ? selectedTopic.subTopics : [];
    };

    // Update main topic dropdown
    const handleMainTopicChange = (name, value) => {
        if (!isDisabled) {
            const updatedFilter = {
                ...conversationFilter,
                mainTopic: value,
                subTopic: '' // Reset subTopic when main topic changes
            };
            setConversationFilter(updatedFilter);
            if (onChange) {
                onChange({
                    type: 'UPDATE_CONTENT',
                    payload: updatedFilter
                });
            }
        }
    };

    // Update sub topic dropdown
    const handleSubTopicChange = (name, value) => {
        if (!isDisabled) {
            const updatedFilter = {
                ...conversationFilter,
                subTopic: value
            };
            setConversationFilter(updatedFilter);
            if (onChange) {
                onChange({
                    type: 'UPDATE_CONTENT',
                    payload: updatedFilter
                });
            }
        }
    };

    // Update gender dropdown
    const handleGenderChange = (name, value) => {
        if (!isDisabled) {
            const updatedFilter = {
                ...conversationFilter,
                gender: value
            };
            setConversationFilter(updatedFilter);
            if (onChange) {
                onChange({
                    type: 'UPDATE_CONTENT',
                    payload: updatedFilter
                });
            }
        }
    };

    // Update age dropdown
    const handleAgeChange = (name, value) => {
        if (!isDisabled) {
            const updatedFilter = {
                ...conversationFilter,
                age: value
            };
            setConversationFilter(updatedFilter);
            if (onChange) {
                onChange({
                    type: 'UPDATE_CONTENT',
                    payload: updatedFilter
                });
            }
        }
    };

    // handle reset filter action
    const handleResetFilter = () => {
        if (!isDisabled) {
            const resetFilter = {
                mainTopic: '',
                subTopic: '',
                gender: '',
                age: ''
            };
            setConversationFilter(resetFilter);
            setSearchResults([]);
            setHasSearched(false);
            setSelectedFlow(null);
            setViewMode('search');
            if (onChange) {
                onChange({
                    type: 'UPDATE_CONTENT',
                    payload: resetFilter
                });
            }
        }
    };

    // handle search flows action
    const handleSearchFlows = async () => {
        if (!isDisabled) {
            setIsLoading(true);
            try {
                const searchParams = {
                    topic: conversationFilter.mainTopic,
                    subTopic: conversationFilter.subTopic,
                    gender: conversationFilter.gender,
                    age: conversationFilter.age
                };
                
                // Remove empty fields
                Object.keys(searchParams).forEach(key => {
                    if (!searchParams[key]) delete searchParams[key];
                });

                const response = await flowService.searchFlows(searchParams);
                
                setSearchResults(response.data?.flows || response.data || []);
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

    // handle flow selection
    const handleFlowSelect = (flow) => {
        if (!isDisabled) {
            setSelectedFlow(flow);
            console.log('Selected flow:', flow);
        }
    };

    // handle save and continue
    const handleSaveAndContinue = () => {
        if (!isDisabled && selectedFlow) {
            // Extract gender and age from the selected flow's audience or use filter values
            // The flow's audience is a string that may contain gender and age information
            const flowId = selectedFlow.id || selectedFlow._id;
            const flowName = selectedFlow.name || '';
            const flowTopic = selectedFlow.topic || '';
            const flowSubTopic = selectedFlow.subTopic || '';
            const flowAudience = selectedFlow.audience || '';
            
            // Try to extract gender and age from audience string if not provided in filter
            let flowGender = conversationFilter.gender || '';
            let flowAge = conversationFilter.age || '';
            
            // If gender/age not in filter, try to extract from audience string
            if (!flowGender && flowAudience) {
                // Check if any gender from formData is in the audience
                const genderMatch = formData.genders.find(g => 
                    flowAudience.includes(g.nameHeb) || flowAudience.includes(g.nameEng)
                );
                if (genderMatch) {
                    flowGender = genderMatch.nameHeb;
                }
            }
            
            if (!flowAge && flowAudience) {
                // Check if any age range from formData is in the audience
                const ageMatch = formData.ages.find(a => 
                    flowAudience.includes(a.range)
                );
                if (ageMatch) {
                    flowAge = ageMatch.range;
                }
            }
            
            // Save complete flow information
            const saveData = {
                flowId: flowId,
                flowName: flowName,
                topic: flowTopic, // Use flow's actual topic
                subTopic: flowSubTopic, // Use flow's actual subTopic
                gender: flowGender,
                age: flowAge,
                // Keep filter values for reference (mainTopic is the filter, topic is the flow's topic)
                mainTopic: conversationFilter.mainTopic,
                // Store the full flow data for display purposes
                flowData: {
                    id: flowId,
                    name: flowName,
                    topic: flowTopic,
                    subTopic: flowSubTopic,
                    audience: flowAudience,
                    description: selectedFlow.description || ''
                }
            };
            
            // In edit mode (when onChange is provided), update via onChange
            if (onChange) {
                onChange({
                    type: 'UPDATE_CONTENT',
                    payload: saveData
                });
            }
            
            // If onSave is provided (new action creation), call it
            if (onSave) {
                onSave(saveData);
            }
            
            console.log('✅ Saved flow link with complete information:', saveData);
        } else {
            alert(t('selectConversation') || 'יש לבחור נתב');
        }
    };

    // handle search again
    const handleSearchAgain = () => {
        if (!isDisabled) {
            setViewMode('search');
            setSelectedFlow(null);
        }
    };

    // Prepare dropdown options
    const mainTopicOptions = formData.topics.map(topic => topic.topic);
    const subTopicOptions = getSubTopicsForTopic();
    const genderOptions = formData.genders.map(g => g.nameHeb);
    const ageOptions = formData.ages.map(a => a.range);

    // Debug logging
    console.log('LinkToExistingConversationAction - conversationFilter:', conversationFilter);
    console.log('LinkToExistingConversationAction - subTopicOptions:', subTopicOptions);
    console.log('LinkToExistingConversationAction - mainTopicOptions:', mainTopicOptions);

    if (loadingFormData) {
        return <div className={styles.loading}>טוען נתונים...</div>;
    }

    // Read-only mode: show saved flow information
    if (isReadOnly && value?.flowId) {
        // Use saved values or fallback to loaded flow data
        const displayName = value.flowName || linkedFlow?.name || 'ללא שם';
        const displayTopic = value.topic || linkedFlow?.topic || 'לא צוין';
        const displaySubTopic = value.subTopic || linkedFlow?.subTopic || 'לא צוין';
        const displayGender = value.gender || 'לא צוין';
        const displayAge = value.age || 'לא צוין';
        
        return (
            <div className={`${styles.formContainer} ${styles.readOnly}`}>
                {loadingLinkedFlow ? (
                    <div className={styles.loading}>טוען פרטי נתב...</div>
                ) : (
                    <div className={styles.readOnlyInfo}>
                        <p><strong>נתב מקושר:</strong> {displayName}</p>
                        <p><strong>ID:</strong> {value.flowId}</p>
                        <p><strong>נושא:</strong> {displayTopic}</p>
                        <p><strong>תת נושא:</strong> {displaySubTopic}</p>
                        <p><strong>מגדר:</strong> {displayGender}</p>
                        <p><strong>גיל:</strong> {displayAge}</p>
                        {linkedFlow?.description && <p><strong>תיאור:</strong> {linkedFlow.description}</p>}
                        {linkedFlow?.audience && <p><strong>קהל יעד:</strong> {linkedFlow.audience}</p>}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className={`${styles.formContainer} ${isDisabled ? styles.disabled : ''}`}>
            {viewMode === 'search' ? (
                // Search Form Mode
                <>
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
                    
                    {/* Sub Topic Dropdown - always show, but disabled if no main topic */}
                    <Input
                        label={t('filterBySubTopic')}
                        name="subTopic"
                        isDropdown={true}
                        value={conversationFilter.subTopic}
                        onChange={handleSubTopicChange}
                        options={subTopicOptions}
                        disabled={isDisabled || !conversationFilter.mainTopic}
                        placeholder={conversationFilter.mainTopic ? t('selectSubTopic') : t('selectMainTopicFirst') || 'בחר נושא ראשי תחילה'}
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
                                onClick={handleSearchFlows}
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
                            {searchResults.map((flow) => (
                                <div 
                                    key={flow.id || flow._id}
                                    className={`${styles.conversationItem} ${
                                        selectedFlow?.id === flow.id || selectedFlow?._id === flow._id ? styles.selected : ''
                                    }`}
                                    onClick={() => handleFlowSelect(flow)}
                                >
                                    <div className={styles.conversationName}>
                                        {flow.name}
                                    </div>
                                    <div className={styles.conversationDetails}>
                                        <span>{flow.topic} {flow.subTopic ? `| ${flow.subTopic}` : ''}</span>
                                        {flow.audience && (
                                            <span className={styles.audience}>{t('targetAudience')}: {flow.audience}</span>
                                        )}
                                    </div>
                                    {flow.description && (
                                        <div className={styles.conversationDescription}>
                                            {flow.description}
                                        </div>
                                    )}
                                    <div className={styles.flowId}>
                                        ID: {flow.id || flow._id}
                                    </div>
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
                                disabled={!selectedFlow}
                            >
                                {isReadOnly ? (t('update') || 'עדכן') : t('saveAndContinue')}
                            </Button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default LinkToExistingConversationAction;
