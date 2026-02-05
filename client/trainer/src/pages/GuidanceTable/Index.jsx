import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ToastContainer } from 'react-toastify';
import RulesTable from '../../components/RulesTable';
import ConversationsList from '../../components/ConversationsList';
import GuidanceTable from '../../components/GuidanceTable/GuidanceTable'; // הקומפוננטה החדשה שבניתי
import styles from './style.module.scss';
import ActionBar from '../../components/ActionBar';
import Button from '@commonClient/components/Button/Button';
import 'react-toastify/dist/ReactToastify.css';
import useAuthStore from '../../stores/authStore';

const GuidanceTablePage = () => {
    const { t } = useTranslation();
    const userData = useAuthStore(state => state.user);
    console.log(userData);
    // State for managing the current view and selected conversation
    const [currentView, setCurrentView] = useState('conversations'); // 'conversations' or 'rules'
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [useNewTable, setUseNewTable] = useState(true); // החלפה בין הטבלה הישנה לחדשה
    
    // Handle conversation selection
    const handleConversationSelect = (conversation) => {
        setSelectedConversation(conversation);
        setCurrentView('rules');
    };

    // Handle back to conversations list
    const handleBackToConversations = () => {
        setCurrentView('conversations');
        setSelectedConversation(null);
    };    

    // Render conversations list view
    if (currentView === 'conversations') {
        return (
            <div className={styles.container}>
                <h1 className={styles.headerTitle}>{t('pageTitle')}</h1>
                <ConversationsList onConversationSelect={handleConversationSelect} />
            </div>
        );
    }

    // אם נבחרה שיחה - מציגים את הטבלה החדשה
    if (selectedConversation && useNewTable) {
        // נתונים לטבלה החדשה - ממרים מהשיחה הנבחרת
        const tableProps = {
            therapistId: selectedConversation.createdBy,
            flowRouteId: selectedConversation._id,
            therapistName: userData.fullName,
            therapistCode: selectedConversation.createdBy,
            flowRouteName: selectedConversation.title || selectedConversation.name,
            flowRouteCode: selectedConversation._id
        };
        console.log(tableProps);

        return (
            <div className={styles.container}>
                <div className={styles.headerSection}>
                    <Button 
                        variant="outline" 
                        onClick={handleBackToConversations}
                        className={styles.backButton}
                    >
                        {t('backToConversations')}
                    </Button>
                    
                    {/* כפתור להחלפה בין הטבלאות - לפיתוח בלבד */}
                    {/* <Button 
                        variant="outline" 
                        onClick={() => setUseNewTable(!useNewTable)}
                        className={styles.toggleButton}
                    >
                        {useNewTable ? 'טבלה ישנה' : 'טבלה חדשה'}
                    </Button> */}
                </div>

                {/* הטבלה החדשה המתקדמת */}
                <GuidanceTable {...tableProps} />
                
                {/* הודעות Toast */}
                <ToastContainer
                    position="top-right"
                    autoClose={5000}
                    hideProgressBar={false}
                    newestOnTop={false}
                    closeOnClick
                    rtl={true}
                    pauseOnFocusLoss
                    draggable
                    pauseOnHover
                    theme="light"
                />
            </div>
        );
    }

    // הטבלה הישנה - נשארת כמו שהיתה
//     return (
//         <div className={styles.container}>
//             <div className={styles.headerSection}>
//                 <Button 
//                     variant="outline" 
//                     onClick={handleBackToConversations}
//                     className={styles.backButton}
//                 >
//                     {t('backToConversations')}
//                 </Button>
                
//                 {/* כפתור להחלפה בין הטבלאות */}
//                 <Button 
//                     variant="outline" 
//                     onClick={() => setUseNewTable(!useNewTable)}
//                     className={styles.toggleButton}
//                 >
//                     {useNewTable ? 'טבלה ישנה' : 'טבלה חדשה'}
//                 </Button>
                
//                 <h1 className={styles.headerTitle}>
//                     {t('rulesForConversation')} {selectedConversation?.title}
//                 </h1>
//             </div>
            
//             <RulesTable
//                 rules={[]} // TODO: חבר לשרת
//                 onDelete={() => {}} // TODO: מימוש
//                 onUpdate={() => {}} // TODO: מימוש
//                 onSave={() => {}} // TODO: מימוש
//             />
//             <div className={styles.floatingActionBar}>
//                 <ActionBar onAddRule={() => {}} />
//             </div>
//         </div>
//     );
};

export default GuidanceTablePage;