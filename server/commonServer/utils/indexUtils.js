const { mongoose } = require("../db");

/**
 * Removes the old 'code' unique index from a MongoDB collection if it exists
 * This is a one-time migration utility to remove legacy indexes
 * 
 * @param {string|Mongoose.Model} collectionNameOrModel - The name of the MongoDB collection or the Mongoose model
 * @param {string} modelName - Optional human-readable model name for logging
 * @returns {Promise<void>}
 */
async function removeCodeIndex(collectionNameOrModel, modelName = null) {
  try {
    if (!mongoose.connection || mongoose.connection.readyState !== 1) {
      const displayName = modelName || (typeof collectionNameOrModel === 'string' ? collectionNameOrModel : 'collection');
      console.warn(`⚠️ Cannot remove code index from ${displayName}: MongoDB not connected`);
      return;
    }

    // Get collection name - either from string or from model
    let collectionName;
    if (typeof collectionNameOrModel === 'string') {
      collectionName = collectionNameOrModel;
    } else {
      // It's a Mongoose model
      collectionName = collectionNameOrModel.collection?.name || collectionNameOrModel.modelName?.toLowerCase() + 's';
    }

    const collection = mongoose.connection.db.collection(collectionName);
    const indexes = await collection.indexes();
    const codeIndex = indexes.find(idx => idx.name === 'code_1');
    
    if (codeIndex) {
      const displayName = modelName || collectionName;
      console.log(`⚠️ Found old "code" unique index on ${displayName} collection. Removing it...`);
      await collection.dropIndex('code_1');
      console.log(`✅ Removed "code" unique index from ${displayName} collection`);
    }
  } catch (error) {
    // Index might not exist or already removed - that's fine
    if (error.code !== 27) { // 27 = IndexNotFound
      const displayName = modelName || (typeof collectionNameOrModel === 'string' ? collectionNameOrModel : 'collection');
      console.warn(`⚠️ Could not remove code index from ${displayName} (might not exist):`, error.message);
    }
  }
}

/**
 * Cache to track which collections have already had their index removed
 * This prevents multiple attempts to remove the same index
 */
const indexRemovalCache = new Set();

/**
 * Removes the code index from a collection (with caching to prevent duplicate attempts)
 * 
 * @param {string|Mongoose.Model} collectionNameOrModel - The name of the MongoDB collection or the Mongoose model
 * @param {string} modelName - Optional human-readable model name for logging
 * @returns {Promise<void>}
 */
async function removeCodeIndexOnce(collectionNameOrModel, modelName = null) {
  // Get collection name for cache key
  let collectionName;
  if (typeof collectionNameOrModel === 'string') {
    collectionName = collectionNameOrModel;
  } else {
    // It's a Mongoose model - get collection name
    collectionName = collectionNameOrModel.collection?.name || 
                    (collectionNameOrModel.modelName?.toLowerCase() + 's');
  }
  
  const cacheKey = collectionName;
  
  if (indexRemovalCache.has(cacheKey)) {
    return; // Already removed
  }
  
  await removeCodeIndex(collectionNameOrModel, modelName);
  indexRemovalCache.add(cacheKey);
}

module.exports = {
  removeCodeIndex,
  removeCodeIndexOnce
};

