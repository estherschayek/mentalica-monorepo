import React from 'react';
import { useTranslation } from 'react-i18next';
import styles from './style.module.scss';

//TODO: update the sidebar to work properly,
// after connecting the server and the DB with the data,
// and also after all the action components (like ChoiceAction) are created.
//now it's just a mockup
const NavigationSidebar = ({ 
  conversationFlow, 
  currentPairIndex, 
  onStepClick,
  className = '',
  currentPath = null
}) => {
  const { t } = useTranslation();
  
  // Helper function to get action label
  const getActionLabel = (actionType) => {
    return t(`actionTypes.${actionType}`) || actionType;
  };

  // Build navigation tree structure from conversation flow using hybrid structure
  const buildNavigationTree = () => {
    if (!conversationFlow) return [];
    const actions = conversationFlow.actions || [];
    const tree = [];
    
    // Helper function to build tree recursively with hybrid structure support
    const buildActionTree = (action, level = 0, branchInfo = null, actionIndex = null) => {
      if (!action) return;
      
      // Calculate position info for main flow actions
      let pairIndex = 0;
      let isLeftStep = true;
      let isCurrentPair = false;
      
      if (actionIndex !== null) {
        pairIndex = Math.floor(actionIndex / 2);
        isLeftStep = actionIndex % 2 === 0;
        isCurrentPair = pairIndex === currentPairIndex;
      }
      
      // Check if this action is currently being edited in a branch
      let isActiveInBranch = false;
      if (currentPath && currentPath.isInBranch && currentPath.choiceStack.length > 0) {
        const currentActiveBranch = currentPath.choiceStack[currentPath.choiceStack.length - 1];
        if (branchInfo && branchInfo.actionId === currentActiveBranch.actionId && 
            branchInfo.optionIndex === currentActiveBranch.optionIndex) {
          isActiveInBranch = true;
        }
      }
      
      const treeItem = {
        id: action.id,
        index: actionIndex || -1,
        pairIndex: pairIndex,
        type: action.type,
        label: getActionLabel(action.type),
        isLeftStep: isLeftStep,
        isCurrentPair: isCurrentPair,
        isActive: isCurrentPair || isActiveInBranch,
        content: action.content,
        level: level,
        branchInfo: branchInfo,
        action: action
      };
      
      tree.push(treeItem);
      
      // If this is a Choice action, handle each option and its nested branches
      if (action.type === 'choice' && action.content && action.content.options && action.branches) {
        action.content.options.forEach((option, optionIndex) => {
          // Check if this option is currently active
          let isCurrentOption = false;
          if (currentPath && currentPath.choiceStack.length > 0) {
            const relevantBranch = currentPath.choiceStack.find(b => b.actionId === action.id);
            if (relevantBranch && relevantBranch.optionIndex === optionIndex) {
              isCurrentOption = true;
            }
          }
          
          // Add the option as a visual component
          const optionItem = {
            id: `${action.id}-option-${optionIndex}`,
            index: -1,
            pairIndex: pairIndex,
            type: 'option',
            label: option.label || `תשובה ${optionIndex + 1}`,
            isLeftStep: isLeftStep,
            isCurrentPair: isCurrentPair,
            isActive: isCurrentOption,
            content: null,
            level: level + 1,
            isOption: true,
            optionIndex: optionIndex,
            branchInfo: { optionIndex, optionLabel: option.label, actionId: action.id },
            isCurrentOption: isCurrentOption
          };
          tree.push(optionItem);
          
          // Get branch actions from hybrid structure
          const branchActions = action.branches[option.id] || [];
          branchActions.forEach(branchAction => {
            buildActionTree(branchAction, level + 2, {
              optionIndex,
              optionLabel: option.label,
              actionId: action.id
            });
          });
        });
      }
    };
    
    // Process main flow actions (those directly in conversationFlow.actions)
    actions.forEach((action, index) => {
      buildActionTree(action, 0, null, index);
    });
    
    return tree;
  };

  // Handle click on navigation item
  const handleItemClick = (item) => {
    if (item.isOption) {
      // Handle option clicks - navigate to that branch
      if (onStepClick && item.branchInfo) {
        console.log('=== SIDEBAR OPTION CLICK ===');
        console.log('Clicked option:', item);
        console.log('Branch info:', item.branchInfo);
        
        // Navigate to the choice action's pair and enter branch mode
        const choiceAction = conversationFlow.actions.find(a => a.id === item.branchInfo.actionId);
        if (choiceAction) {
          const choiceIndex = conversationFlow.actions.findIndex(a => a.id === item.branchInfo.actionId);
          const choicePairIndex = Math.floor(choiceIndex / 2);
          onStepClick(choicePairIndex, choiceIndex, item.branchInfo);
        }
      }
    } else if (!item.isOption && onStepClick && item.index >= 0) {
      // Handle regular action clicks (main flow only)
      console.log('=== SIDEBAR NAVIGATION CLICK ===');
      console.log('Clicked item:', item);
      console.log('Going to pairIndex:', item.pairIndex, 'actionIndex:', item.index);
      onStepClick(item.pairIndex, item.index);
    } else if (!item.isOption && !item.branchInfo && item.index < 0) {
      // This is a branch action, don't allow direct navigation to it
      console.log('=== BRANCH ACTION CLICK (IGNORED) ===');
      console.log('Branch actions cannot be navigated to directly');
    }
  };

  // Get display text for the action
  const getDisplayText = (item) => {
    if (item.isOption) {
      return `${t('answerPrefix')} ${item.label}`;
    }
    
    const { content, type, label, branchInfo } = item;
    
    // Add branch information if exists
    let branchPrefix = '';
    if (branchInfo && branchInfo.optionLabel) {
      branchPrefix = `[${branchInfo.optionLabel}] `;
    }
    
    // Try to get meaningful content based on common patterns
    if (content) {
      // For choice actions
      if (content.question) {
        return `${branchPrefix}${content.question}`;
      }
      // For text content
      if (content.content) {
        return `${branchPrefix}${content.content}`;
      }
      // For endConversation
      if (content.endMessage) {
        return `${branchPrefix}${content.endMessage}`;
      }
      // For media content
      if (content.title) {
        return `${branchPrefix}${content.title}`;
      }
      // For image content
      if (content.caption) {
        return `${branchPrefix}${content.caption}`;
      }
      if (content.alt) {
        return `${branchPrefix}${content.alt}`;
      }
      // For any other string content
      if (typeof content === 'string') {
        return `${branchPrefix}${content}`;
      }
    }
    
    // Fallback to generic label
    return `${branchPrefix}${label}`;
  };

  const navigationTree = buildNavigationTree();

  return (
    <div className={`${styles.sidebar} ${className}`}>
      
      <div className={styles.navigationTree}>
        {navigationTree.length === 0 ? (
          <div className={styles.emptyState}>
            <p>{t('startBuilding')}</p>
          </div>
        ) : (
          navigationTree.map((item, index) => (
            <div
              key={item.id}
              className={`
                ${styles.navItem} 
                ${styles[`level${Math.min(item.level, 6)}`]}
                ${item.isActive ? styles.active : ''}
                ${item.isCurrentPair ? styles.currentPair : ''}
                ${item.isOption ? styles.optionItem : ''}
                ${item.level > 0 ? styles.branchItem : ''}
                ${item.level > 1 && !item.isOption ? styles.nestedAction : ''}
                ${item.isCurrentOption ? styles.currentOption : ''}
              `}
              style={{
                opacity: item.isOption ? 0.8 : 1
              }}
              onClick={() => handleItemClick(item)}
            >
              <div className={styles.actionIcon}>
                {item.isOption 
                  ? '├' 
                  : item.level === 0 
                    ? '☐' 
                    : '└'
                }
              </div>
              
              <div className={styles.actionContent}>
                <div className={styles.actionText}>
                  {getDisplayText(item)}
                </div>
                {item.branchInfo && !item.isOption && (
                  <div className={styles.branchInfo}>
                    {getActionLabel(item.type)}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NavigationSidebar; 