// Clean data transformation utility for NavigationSidebar
// Converts complex conversationFlow structure to simple tree nodes for rendering

export const buildNavigationTree = (actions, parentPath = []) => {
    if (!actions || actions.length === 0) return [];

    return actions.map(action => {
        if (!action || !action.id || !action.type) {
            return null;
        }
        const node = {
            id: action.id,
            label: getActionLabel(action),
            type: action.type,
            path: [...parentPath], // For non-choice actions, keep parent path
            children: []
        };

        if (action.type === 'choice' && action.content && action.content.options) {
            // For choice actions, we need to create branches for each option
            node.children = action.content.options.map(option => {
                // Path to navigate to this specific option
                const optionPath = [...parentPath, { 
                    choiceActionId: action.id, 
                    activeOptionId: option.id 
                }];
                console.log("BRANCHES FOR ACTION", action.id, action.branches);
                return {
                    id: option.id,
                    label: `תשובה: ${option.label || 'תשובה ללא שם'}`,
                    type: 'option',
                    path: optionPath,
                    children: buildNavigationTree(
                        action.branches &&
                        action.branches[option.id] &&
                        Array.isArray(action.branches[option.id])
                            ? action.branches[option.id]
                            : [],
                        optionPath
                    )
                    
                    // children: buildNavigationTree(
                    //     (action.branches && action.branches[option.id]) ? action.branches[option.id] : [], 
                    //     optionPath
                    // )
                };
            });
        }

        return node;
    }).filter(Boolean); // Remove null values
};

// Helper function to get appropriate label for each action type
const getActionLabel = (action) => {
    switch (action.type) {
        case 'choice':
            return action.content.question || 'שאלת בחירה';
        case 'message':
            return action.content.content || 'הודעה';
        case 'endConversation':
            return action.content.endMessage || 'סיום שיחה';
        case 'openQuestion':
            return action.content.question || 'שאלה פתוחה';
        case 'multipleChoice':
            return action.content.question || 'רב ברירה';
        case 'scale':
            return action.content.question || 'דירוג';
        case 'fileUpload':
            return 'העלאת קובץ';
        case 'audioMessage':
            return 'הודעה קולית';
        case 'videoMessage':
            return 'הודעת וידאו';
        default:
            return action.type || 'פעולה לא ידועה';
    }
};




