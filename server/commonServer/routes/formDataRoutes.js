const express = require("express");
const router = express.Router();
const ConsultingMethodService = require("../services/ConsultingMethodService");
const LanguageService = require("../services/LanguageService");
const OrganizationService = require("../services/OrganizationService");
const TraitService = require("../services/TraitService");

// endpoint לקבלת כל המידע הדרוש לטופס עדכון פרטים
router.get("/profile-form-data", async (req, res, next) => {
  try {
    const [
      consultingMethods,
      languages,
      organizations,
      traits
    ] = await Promise.all([
      ConsultingMethodService.getAllConsultingMethod(),
      LanguageService.getAllLanguages(),
      OrganizationService.getAllOrganizations(),
      TraitService.getAllTraits()
    ]);

    console.log('Raw data from database:');
    console.log('consultingMethods:', consultingMethods.length, consultingMethods);
    console.log('languages:', languages.length, languages);
    console.log('organizations:', organizations.length, organizations);
    console.log('traits:', traits.length, traits);

    // Warning messages for missing data (but don't fail)
    const warnings = [];
    if (consultingMethods.length === 0) {
      warnings.push('שיטות ייעוץ');
    }
    if (languages.length === 0) {
      warnings.push('שפות');
    }
    if (organizations.length === 0) {
      warnings.push('ארגונים');
    }
    if (traits.length === 0) {
      warnings.push('התמחויות');
    }

    if (warnings.length > 0) {
      console.warn('⚠️ Missing data for:', warnings.join(', '));
    }

    const formData = {
      consultingMethods: consultingMethods.map(method => ({
        code: method.code,
        nameHeb: method.nameHeb,
        nameEng: method.nameEng
      })),
      languages: languages.map(language => ({
        code: language.code,
        nameHeb: language.nameHeb,
        nameEng: language.nameEng
      })),
      organizations: organizations.map(org => ({
        code: org.code,
        nameHeb: org.nameHeb,
        nameEng: org.nameEng
      })),
      expertiseOptions: traits.map(trait => ({
        code: trait.code,
        nameHeb: trait.nameHeb,
        nameEng: trait.nameEng
      }))
    };

    console.log('Final form data sent to client:', formData);
    
    // Include warnings in response if any
    const response = { 
      success: true, 
      data: formData 
    };
    
    if (warnings.length > 0) {
      response.warnings = `חסרים נתונים עבור: ${warnings.join(', ')}`;
    }
    
    res.json(response);
  } catch (error) {
    console.error('Error in profile-form-data endpoint:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'שגיאה בטעינת נתוני הטופס'
    });
  }
});

module.exports = router;