import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './NavigationSidebar.module.scss';
import nodeIcon from '@commonClient/assets/nodeIcon.svg';
import { getActionTypeLabel } from '../../i18n/actionTypeLabel';

const TreeNode = ({ node, onNavigate, currentPath = [] }) => {
    const { t } = useTranslation();
    const [isOpen, setIsOpen] = useState(true); // Default to open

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
                    </div>
                )}
            </div>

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
