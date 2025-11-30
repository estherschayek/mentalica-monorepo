import React from 'react';
import { useTranslation } from 'react-i18next';
import styles from './NavigationSidebar.module.scss';
import TreeNode from './TreeNode';
import { buildNavigationTree } from './flowTreeUtils';
// import { normalizeFlowActions } from '../../pages/FlowBuilder/utils/normalizationFlow';

const NavigationSidebar = ({ conversationFlow, onNavigate, currentContextStack = [] }) => {
    const { t } = useTranslation();
    

    let navigationTree = [];
    
    try {
        navigationTree = buildNavigationTree(conversationFlow?.actions || []);
    } catch (error) {
        navigationTree = [];
    }

    return (
        <div className={styles.sidebar}>
            <h3 className={styles.sidebarTitle}>{t('flowOverview') || 'סקירת הנתב'}</h3>
            <div className={styles.navigationTree}>
                {navigationTree.length === 0 ? (
                    <p className={styles.emptyMessage}>
                        {t('flowIsEmpty') || 'הנתב ריק - הוסף פעולות כדי לראות אותן כאן'}
                    </p>
                ) : (
                    navigationTree.map(node => (
                        <TreeNode 
                            key={node.id} 
                            node={node} 
                            onNavigate={onNavigate}
                            currentPath={currentContextStack}
                        />
                    ))
                )}
            </div>
        </div>
    );
};

export default NavigationSidebar;