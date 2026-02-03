import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './NavigationSidebar.module.scss';
import nodeIcon from '@commonClient/assets/nodeIcon.svg';
import { getActionTypeLabel } from '../../i18n/actionTypeLabel';
import { flowService } from '@commonClient/api/flowApi';
import { buildNavigationTree } from './flowTreeUtils';

// Component to render flow tree in popup (simplified, non-interactive version)
const FlowTreeRenderer = ({ node, level = 0 }) => {
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(true);
    const hasChildren = node.children && node.children.length > 0;
    const indent = level * 16;

    const getActionDisplayName = (actionType) => getActionTypeLabel(t, actionType);

    return (
        <div className={styles.popupTreeNode} style={{ marginRight: `${indent}px` }}>
            <div className={styles.popupNodeContent}>
                <span className={styles.popupNodeNumber}>{node.number}</span>
                {hasChildren && (
                    <span 
                        className={styles.popupToggleIcon} 
                        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
                    >
                        {isOpen ? '▼' : '►'}
                    </span>
                )}
                {node.type === 'choice' ? (
                    <span className={styles.popupNodeLabel}>{node.label}</span>
                ) : (
                    <div className={styles.popupActionContainer}>
                        <span className={styles.popupActionLabel}>{node.label}</span>
                        <span className={styles.popupActionType}>{getActionDisplayName(node.type)}</span>
                    </div>
                )}
            </div>
            {isOpen && hasChildren && (
                <div className={styles.popupChildrenContainer}>
                    {node.children.map(childNode => (
                        <FlowTreeRenderer
                            key={childNode.id}
                            node={childNode}
                            level={level + 1}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

const TreeNode = ({ node, onNavigate, currentPath = [] }) => {
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(true); // Default to open
    const [showFlowPopup, setShowFlowPopup] = useState(false);
    const [linkedFlow, setLinkedFlow] = useState(null);
    const [loadingFlow, setLoadingFlow] = useState(false);

    const hasChildren = node.children && node.children.length > 0;

    // Get the display name for action types (centralized)
    const getActionDisplayName = (actionType) => getActionTypeLabel(t, actionType);
    const buildNodePath = (parentPath, node) => {
        // parentPath already stores [{ choiceActionId, activeOptionId }, ...]
        // option nodes already carry the full path in node.path (built in flowTreeUtils)
        return node.path || parentPath;
    };
  
    const handleClick = () => {
        if (onNavigate) {
            debugger;
            console.log(' ',node.id, node.parentId, 'navigating to', node.path);
            onNavigate(node.path || []);
        }
    };

    const toggleOpen = (e) => {
        e.stopPropagation();
        setIsOpen(!isOpen);
    };

    // Check if this node is currently active/selected
    const isActive = JSON.stringify(node.path || []) === JSON.stringify(currentPath);

    // Handle flow ID click for linkToExistingConversation
    const handleFlowIdClick = async (e) => {
        e.stopPropagation();
        if (node.type === 'linkToExistingConversation') {
            // Get flowId from various possible locations
            const flowId = node.content?.flowId || node.content?.flowData?.id;
            if (flowId) {
                setShowFlowPopup(true);
                setLoadingFlow(true);
                try {
                    const flow = await flowService.getFlow(flowId);
                    setLinkedFlow(flow.data);
                } catch (error) {
                    console.error('Error loading flow:', error);
                    setLinkedFlow(null);
                } finally {
                    setLoadingFlow(false);
                }
            }
        }
    };

    const closeFlowPopup = (e) => {
        e.stopPropagation();
        setShowFlowPopup(false);
        setLinkedFlow(null);
    };

    return (
        <div className={styles.treeNode}>
            <div
                className={`${styles.nodeContent} ${isActive ? styles.activeNode : ''}`}
                onClick={handleClick}
            >
                <span className={styles.nodeNumber}>{node.number}</span>
                {hasChildren && (
                    <span className={styles.toggleIcon} onClick={toggleOpen}>
                        {isOpen ? '▼' : '►'}
                    </span>
                )}
           
                {node.type === 'choice' ? (
                    <>
                        {/* remove circle/icon before question */}
                        <span className={styles.nodeLabel}>{node.label}</span>
                    </>
                ) : (
                    <div className={styles.actionContainer}>
                        <span className={styles.actionLabel}>{node.label}</span>
                        <span className={styles.actionType}>{getActionDisplayName(node.type)}</span>
                        {node.type === 'linkToExistingConversation' && (
                            <div className={styles.flowInfo}>
                                {/* Get flowId from various possible locations */}
                                {(node.content?.flowId || node.content?.flowData?.id) && (
                                    <span 
                                        className={styles.flowIdLink}
                                        onClick={handleFlowIdClick}
                                        title="לחץ כדי לראות פרטי הנתב המקושר"
                                    >
                                        ID: {node.content?.flowId || node.content?.flowData?.id}
                                    </span>
                                )}
                                {/* {(node.content?.flowName || node.content?.flowData?.name) && (
                                    <span className={styles.flowName}>
                                        {node.content?.flowName || node.content?.flowData?.name}
                                    </span>
                                )}
                                {(node.content?.mainTopic || node.content?.subTopic || node.content?.flowData?.mainTopic || node.content?.flowData?.subTopic) && (
                                    <span className={styles.flowTopic}>
                                        {node.content?.mainTopic || node.content?.flowData?.mainTopic || ''}
                                        {(node.content?.subTopic || node.content?.flowData?.subTopic) 
                                            ? ` - ${node.content?.subTopic || node.content?.flowData?.subTopic}` 
                                            : ''}
                                    </span>
                                )}
                                {(node.content?.gender || node.content?.age) && (
                                    <span className={styles.flowAudience}>
                                        {[node.content?.gender, node.content?.age].filter(Boolean).join(', ')}
                                    </span>
                                )} */}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Flow Popup Modal */}
            {showFlowPopup && (
                <div className={styles.popupOverlay} onClick={closeFlowPopup}>
                    <div className={styles.popupContent} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.popupHeader}>
                            <h3>פרטי הנתב המקושר</h3>
                            <button className={styles.closeButton} onClick={closeFlowPopup}>×</button>
                        </div>
                        <div className={styles.popupBody}>
                            {loadingFlow ? (
                                <div>טוען...</div>
                            ) : linkedFlow ? (
                                <div>
                                    <div className={styles.popupFlowInfo}>
                                        <p><strong>שם:</strong> {linkedFlow.name || node.content?.flowName || 'ללא שם'}</p>
                                        <p><strong>נושא ראשי:</strong> {linkedFlow.topic || node.content?.topic || 'לא צוין'}</p>
                                        {(linkedFlow.subTopic || node.content?.subTopic) && (
                                            <p><strong>תת נושא:</strong> {linkedFlow.subTopic || node.content?.subTopic}</p>
                                        )}
                                         <p><strong>קהל יעד:</strong> {linkedFlow.audience || node.content?.audience || 'לא צוין'}</p>
                                        <p style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #e0e4e7', fontFamily: 'monospace', fontSize: '0.9rem' }}>
                                            <strong>ID:</strong> {linkedFlow.id || linkedFlow._id || node.content?.flowId}
                                        </p>
                                    </div>
                                    
                                    {/* Flow Structure Tree */}
                                    {linkedFlow.actions && linkedFlow.actions.length > 0 && (
                                        <div className={styles.popupFlowTree}>
                                            <h4 className={styles.popupTreeTitle}>מבנה הנתב:</h4>
                                            <div className={styles.popupTreeContainer}>
                                                {buildNavigationTree(linkedFlow.actions || []).map(flowNode => (
                                                    <FlowTreeRenderer
                                                        key={flowNode.id}
                                                        node={flowNode}
                                                        level={0}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div>
                                    <p>לא ניתן לטעון את פרטי הנתב</p>
                                    {node.content?.flowId && (
                                        <p style={{ marginTop: '12px', fontFamily: 'monospace', fontSize: '0.9rem' }}>
                                            <strong>ID:</strong> {node.content.flowId}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {isOpen && hasChildren && (
                <div className={styles.childrenContainer}>
                    {node.children.map(childNode => (
                        <TreeNode
                            key={childNode.id}
                            node={{ ...childNode, path: buildNodePath(currentPath, childNode) }}
                            onNavigate={onNavigate}
                            currentPath={currentPath}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default TreeNode;
