
export const buildNavigationTree = (actions, parentContextPath = [], parentNumber = '') => {
    if (!actions || actions.length === 0) return [];

    return actions.map((action, idx) => {
        const currentNumber = parentNumber ? `${parentNumber}.${idx + 1}` : `${idx + 1}`;
        const node = {
            id: action.id,
            type: action.type,
            label: getActionLabel(action),
            number: currentNumber,
            // for a choice node, navigation occurs via its option children; keep path as parentContextPath
            path: parentContextPath,
            children: []
        };

        if (action.type !== "choice" || !action.content?.options) {
            return node;
        }

        // support both Map and plain object for branches
        const branches =
            action.branches instanceof Map
                ? Object.fromEntries(action.branches)
                : (action.branches || {});

        node.children = action.content.options.map((option, optIdx) => {
            const optionPath = [
                ...parentContextPath,
                { choiceActionId: action.id, activeOptionId: option.id }
            ];
            const optionNumber = `${currentNumber}.${optIdx + 1}`;

            return {
                id: option.id,
                type: "option",
                label: `תשובה: ${option.label || "תשובה ללא שם"}`,
                number: optionNumber,
                path: optionPath,
                children: buildNavigationTree(branches[option.id] || [], optionPath, optionNumber)
            };
        });

        return node;
    });
};


// Helper function to get appropriate label for each action type
const getActionLabel = (action) => {
    switch (action.type) {
        case 'choice':
            return action.content?.question || 'שאלת בחירה';
        case 'message':
            return action.content?.content || 'הודעה';
        case 'endConversation':
            return action.content?.endMessage || 'סיום שיחה';
        case 'openQuestion':
            return action.content?.question || 'שאלה פתוחה';
        case 'multipleChoice':
            return action.content?.question || 'רב ברירה';
        case 'scale':
            return action.content?.question || 'דירוג';
        case 'uploadImage':
            return action.content?.caption || 'העלאת תמונה';
        case 'link':
            return action.content?.text || 'קישור';
        case 'uploadFile':
            return action.content?.description || 'העלאת קובץ';
        case 'fileUpload':
            return action.content?.description || 'העלאת קובץ';
        case 'audioMessage':
            return 'הודעה קולית';
        case 'videoMessage':
            return 'הודעת וידאו';
        default:
            return action.type || 'פעולה לא ידועה';
    }
};




