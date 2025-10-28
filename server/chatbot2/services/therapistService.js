const User = require("../../commonServer/models/User");

/**
 * Therapist Matching Service
 * Matches patients with therapists based on specialization
 */

/**
 * Find and match a therapist based on specialization/topic
 * @param {String} specialization - The specialization or topic to match
 * @returns {Object|null} Matched therapist or null
 */
exports.matchTherapist = async (specialization) => {
  try {
    if (!specialization) {
      console.warn("No specialization provided for therapist matching");
      return null;
    }

    // Search for therapists with matching major or second specialization
    const therapist = await User.findOne({
      role: "therapist",
      $or: [
        { majorSpecialization: specialization },
        { secondSpecialization: specialization },
      ],
      videoConsulting: true, // Only therapists who offer video consulting
    }).select("fullName email majorSpecialization secondSpecialization profileImage");

    if (therapist) {
      console.log(`✅ Matched therapist: ${therapist.fullName} for specialization: ${specialization}`);
      return therapist;
    }

    console.log(`⚠️ No therapist found for specialization: ${specialization}`);
    return null;
  } catch (error) {
    console.error("❌ Error matching therapist:", error);
    throw error;
  }
};

/**
 * Get all available therapists with optional filters
 * @param {Object} filters - Optional filters (specialization, videoConsulting, etc.)
 * @returns {Array} List of therapists
 */
exports.getAvailableTherapists = async (filters = {}) => {
  try {
    const query = { role: "therapist", ...filters };
    
    const therapists = await User.find(query)
      .select("fullName email majorSpecialization secondSpecialization profileImage videoConsulting")
      .sort({ createdAt: -1 });

    return therapists;
  } catch (error) {
    console.error("❌ Error fetching therapists:", error);
    throw error;
  }
};

/**
 * Check therapist availability
 * @param {String} therapistId - Therapist user ID
 * @returns {Boolean} Whether therapist is available
 */
exports.checkTherapistAvailability = async (therapistId) => {
  try {
    const therapist = await User.findById(therapistId);
    
    if (!therapist || therapist.role !== "therapist") {
      return false;
    }

    // TODO: Add more sophisticated availability checking
    // For now, just check if they offer video consulting
    return therapist.videoConsulting === true;
  } catch (error) {
    console.error("❌ Error checking therapist availability:", error);
    return false;
  }
};

module.exports = exports;
