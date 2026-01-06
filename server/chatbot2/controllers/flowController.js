const { findMatchingFlows, findBestMatchingFlow } = require('../services/flowMatchingService');

/**
 * Get flows matching topic, subtopic, age (from birthYear), and gender
 * 
 * Request body:
 * - topic: string (main topic)
 * - subTopic: string (sub topic)
 * - birthYear: number (birth year - will be converted to age and matched to age range)
 * - gender: string (gender)
 * 
 * Returns:
 * - success: boolean
 * - data: array of matching flows (or single best match if bestMatch=true)
 * - count: number of matches
 */
exports.getFlowByTopicAgeGender = async (req, res) => {
    try {
        const { topic, subTopic, birthYear, gender, bestMatch = false } = req.body;
        
        // Validate required parameters
        if (!topic) {
            return res.status(400).json({ 
                success: false, 
                error: 'Topic is required' 
            });
        }
        
        console.log('🔍 Searching flows with:', { topic, subTopic, birthYear, gender, bestMatch });
        
        let result;
        if (bestMatch) {
            // Return the best matching flow
            result = await findBestMatchingFlow({ topic, subTopic, birthYear, gender });
            return res.status(200).json({ 
                success: true, 
                data: result,
                count: result ? 1 : 0
            });
        } else {
            // Return all matching flows
            result = await findMatchingFlows({ topic, subTopic, birthYear, gender });
            return res.status(200).json({ 
                success: true, 
                data: result,
                count: result.length
            });
        }
    } catch (error) {
        console.error('❌ Error in getFlowByTopicAgeGender:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
} 