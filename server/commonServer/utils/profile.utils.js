function getPreferredLanguage(user) {
    return (
      user.preferredLanguage ||
      (Array.isArray(user.languages) && user.languages.length ? user.languages[0] : "")
    );
  }
  
  function calcProfileStatus(user) {
    const preferredLanguage = getPreferredLanguage(user);
  
    const missing = [];
    if (!user.nickname && !user.fullName) missing.push("nickname");
    if (!user.gender) missing.push("gender");
    if (!user.birthYear) missing.push("birthYear");
    if (!preferredLanguage) missing.push("language");
    if (!user.userDeclaration) missing.push("userDeclaration");
  
    return {
      preferredLanguage: preferredLanguage || "",
      missingFields: missing,
      profileComplete: missing.length === 0,
    };
  }
  
  function mapUserResponse(user) {
    const { preferredLanguage, missingFields, profileComplete } = calcProfileStatus(user);
  
    return {
      id: user._id,
      uuid: user.uuid,
      email: user.email || "",
      fullName: user.fullName || "",
      nickname: user.nickname || "",
      gender: user.gender || "",
      birthYear: user.birthYear || "",
      preferredLanguage,
      languages: user.languages || [],
      profileComplete,
      missingFields,
      organizationId: user.organizationId || null,
      userDeclaration:user.userDeclaration || false
    };
  }
  
  module.exports = { getPreferredLanguage, calcProfileStatus, mapUserResponse };
  