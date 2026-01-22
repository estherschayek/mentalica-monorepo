const express = require("express");
const router = express.Router();
const ConsultingMethodService = require("../services/ConsultingMethodService");
const LanguageService = require("../services/LanguageService");
const OrganizationService = require("../services/OrganizationService");
const TopicService = require("../services/TopicService");
const GenderService = require("../services/GenderService");
const AgeService = require("../services/AgeService");

// endpoint לקבלת כל המידע הדרוש לטופס עדכון פרטים
router.get("/profile-form-data", async (req, res, next) => {
  try {
    const [
      consultingMethods,
      languages,
      organizations,
    ] = await Promise.all([
      ConsultingMethodService.getAllConsultingMethod(),
      LanguageService.getAllLanguages(),
      OrganizationService.getAllOrganizations(),
    ]);

    console.log('Raw data from database:');
    console.log('consultingMethods:', consultingMethods.length, consultingMethods);
    console.log('languages:', languages.length, languages);
    console.log('organizations:', organizations.length, organizations);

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

//לקבלת כל המידע הדרוש לצורך קישור נתב לנתב אחר במערכת לפי נושא ותת נושא
router.get("/flow-route-form-data", async (req, res, next) => {
  try {
    const [
      topics,
      genders,
      ages,
    ] = await Promise.all([
      TopicService.getAllTopics(),
      GenderService.getAllGenders(),
      AgeService.getAllAges(),
    ]);

    console.log('Raw data from database:');
    console.log('topics:', topics.length, topics);
    console.log('genders:', genders.length, genders);
    console.log('ages:', ages.length, ages);

    // Warning messages for missing data (but don't fail)
    const warnings = [];
    if (topics.length === 0) {
      warnings.push('נושאים');
    }
    if (genders.length === 0) {
      warnings.push('מגדרים');
    }
    if (ages.length === 0) {
      warnings.push('גילאים');
    }

    if (warnings.length > 0) {
      console.warn('⚠️ Missing data for:', warnings.join(', '));
    }

    const formData = {
      topics: topics.map(topic => ({
        topic: topic.topic,
        subTopics: topic.subTopics
      })),
      genders: genders.map(gender => ({
       nameHeb: gender.nameHeb,
       nameEng: gender.nameEng
      })),
      ages: ages.map(age => ({
       range: age.range
      })),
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

router.get("/languages-genders-form-data", async (req, res, next) => {
  try {
    const [
      languages,
      genders,
    ] = await Promise.all([
      LanguageService.getAllLanguages(),
      GenderService.getAllGenders(),
    ]);

    console.log('Raw data from database:');
    console.log('languages:', languages.length, languages);
    console.log('genders:', genders.length, genders);


    // Warning messages for missing data (but don't fail)
    const warnings = [];
    if (languages.length === 0) {
      warnings.push('שפות');
    }
    if (genders.length === 0) {
      warnings.push('מגדרים');
    }
  

    if (warnings.length > 0) {
      console.warn('⚠️ Missing data for:', warnings.join(', '));
    }

    const formData = {
 
      genders: genders.map(gender => ({
       nameHeb: gender.nameHeb,
       nameEng: gender.nameEng
      })),
      languages: languages.map(language => ({
        nameHeb: language.nameHeb,
        nameEng: language.nameEng
      })),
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