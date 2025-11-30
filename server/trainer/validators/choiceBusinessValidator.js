

function validateChoiceBusinessRules(action) {
    if (action.type !== "choice") return;
  
    const { question, options, maxSelections, shuffle } = action.content;
  
    // 1. length limits
    if (question.length > 500) {
      throw new Error("שאלת choice יכולה להכיל עד 500 תווים");
    }
  
    if (options.length > 10) {
      throw new Error("Choice יכול להכיל עד 10 אפשרויות בלבד");
    }
  
    // 2. Each option content rules
    options.forEach((opt, i) => {
      if (opt.label.length > 200) {
        throw new Error(`Option[${i}] יכול להכיל עד 200 תווים`);
      }
    });
  
    // 3. Additional optional business rules
    if (typeof maxSelections === "number" && maxSelections > options.length) {
      throw new Error("maxSelections לא יכול להיות גדול מכמות האפשרויות");
    }
  
    if (typeof shuffle !== "undefined" && typeof shuffle !== "boolean") {
      throw new Error("shuffle חייב להיות true/false");
    }
  
    console.log("✅ עבר validator עסקי של Choice");
  }
  
  module.exports = { validateChoiceBusinessRules };
  