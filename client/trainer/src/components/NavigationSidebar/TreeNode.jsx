import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './NavigationSidebar.module.scss';
import nodeIcon from '../../../../commonClient/assets/nodeIcon.svg';
import { getActionTypeLabel } from '../../i18n/actionTypeLabel';

const TreeNode = ({ node, onNavigate, currentPath = [] }) => {
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(true); // Default to open

    const hasChildren = node.children && node.children.length > 0;

    // Get the display name for action types (centralized)
    const getActionDisplayName = (actionType) => getActionTypeLabel(t, actionType);

    const handleClick = () => {
        if (onNavigate) {
            onNavigate(node.path);
        }
    };

    const toggleOpen = (e) => {
        e.stopPropagation();
        setIsOpen(!isOpen);
    };

    // Check if this node is currently active/selected
    const isActive = JSON.stringify(node.path) === JSON.stringify(currentPath);

    return (
        <div className={styles.treeNode}>
            <div 
                className={`${styles.nodeContent} ${isActive ? styles.activeNode : ''}`} 
                onClick={handleClick}
            >
                {hasChildren && (
                    <span className={styles.toggleIcon} onClick={toggleOpen}>
                        {isOpen ? '▼' : '►'}
                    </span>
                )}
                {node.type === 'choice' ? (
                    // Node (צומת) - display icon only
                    <>
                        <img src={nodeIcon} alt="צומת" className={styles.nodeIcon} />
                        <span className={styles.nodeLabel}>{node.label}</span>
                    </>
                ) : (
                    // Action (פעולה) - display action name on top line, action type on bottom line
                    <div className={styles.actionContainer}>
                        <span className={styles.actionLabel}>{node.label}</span>
                        <span className={styles.actionType}>{getActionDisplayName(node.type)}</span>
                    </div>
                )}
            </div>

            {isOpen && hasChildren && (
                <div className={styles.childrenContainer}>
                    {node.children.map(childNode => (
                        <TreeNode 
                            key={childNode.id} 
                            node={childNode} 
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
