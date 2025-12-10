// utils/flowNormalizer.js

function normalizeActionsFromClient(actions, parentId = null) {
  return actions.map(action => {
    // Keep an explicit parentId if the client already set it; otherwise fall back to the provided parentId
    const normAction = {
      ...action,
      parentId: action.parentId ?? parentId, // root actions keep null
    };

    if (action.branches) {
      // Map או Object? הפוך ל-Map תמיד
      const branchesMap = action.branches instanceof Map
        ? action.branches
        : new Map(Object.entries(action.branches));

      normAction.branches = new Map(
        Array.from(branchesMap.entries()).map(([optionId, branchActions]) => [
          optionId,
          normalizeActionsFromClient(branchActions, action.id)
        ])
      );
    }

    return normAction;
  });
}

module.exports = { normalizeActionsFromClient };
  