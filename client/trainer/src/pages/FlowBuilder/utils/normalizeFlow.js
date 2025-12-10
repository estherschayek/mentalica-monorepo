export function normalizeFlowActions(actions) {
    if (!Array.isArray(actions)) return [];

    return actions.map(action => {
        if (action.type !== "choice") return action;

        const options = action.content?.options || [];
        const originalBranches = action.branches || {};

        const normalizedBranches = {};

        options.forEach(opt => {
            const optionId = opt.id;

            // אם קיים סניף — קחי אותו
            if (Array.isArray(originalBranches[optionId])) {
                normalizedBranches[optionId] = originalBranches[optionId];
            } 
            // אם לא — תני מערך ריק
            else {
                normalizedBranches[optionId] = [];
            }
        });

        return {
            ...action,
            branches: normalizedBranches
        };
    });
}
