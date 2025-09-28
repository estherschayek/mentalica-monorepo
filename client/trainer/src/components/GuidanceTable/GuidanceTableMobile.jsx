import React, { useState } from 'react';
import { FaPlus, FaEdit, FaTrash, FaSave, FaTimes, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { sweetAlertService } from '../../services/sweetAlertService'; // ייבוא SweetAlert Service

const GuidanceTableMobile = ({ 
  rules, 
  dropdownOptions, 
  onAddRule, 
  onUpdateRule, 
  onDeleteRule 
}) => {
  const [expandedRule, setExpandedRule] = useState(null);
  const [editingRule, setEditingRule] = useState(null);
  const [newRule, setNewRule] = useState({
    emotionPattern: '',
    keyWords: [''],
    agentType: '',
    agentResponse: ''
  });
  const [showNewRuleForm, setShowNewRuleForm] = useState(false);

  // validation מחוזק - זהה לקומפוננט Desktop
 // validation מחוזק - מותאם לרשימות החדשות
const validateRuleData = (ruleData) => {
  const errors = [];
  
  const validEmotions = [
    'שמחה', 'עצב', 'כעס', 'פחד', 'הפתעה', 'גאווה', 'תסכול', 'חרדה', 
    'תקווה', 'בדידות', 'הקלה', 'בלבול', 'שלווה', 'עניין', 'אהדה', 
    'בושה', 'אשמה', 'קנאה', 'סיפוק', 'אכזבה', 'ביטחון', 'חמלה', 
    'ייאוש', 'שקט', 'דכאון', 'לחץ', 'עייפות רגשית', 'חרטה'
  ];
  
  const validAgentTypes = ['מקשיב', 'חוקר', 'יועץ'];
  
  if (!ruleData.emotionPattern || ruleData.emotionPattern.trim() === '') {
    errors.push('יש לבחור רגש או דפוס חשיבה');
  } else if (!validEmotions.includes(ruleData.emotionPattern)) {
    errors.push('רגש לא תקין. נא לבחור מהרשימה המוגדרת');
  }
  
  if (!ruleData.agentType || ruleData.agentType.trim() === '') {
    errors.push('יש לבחור סוכן');
  } else if (!validAgentTypes.includes(ruleData.agentType)) {
    errors.push('סוכן לא תקין. נא לבחור מהרשימה המוגדרת');
  }
  
  if (!ruleData.agentResponse || ruleData.agentResponse.trim() === '') {
    errors.push('יש להזין תגובת סוכן');
  }
  
  if (!ruleData.keyWords || ruleData.keyWords.length === 0 || ruleData.keyWords.every(kw => !kw.trim())) {
    errors.push('יש להזין לפחות מילת מפתח אחת');
  }
  
  if (ruleData.agentResponse && ruleData.agentResponse.trim().length < 10) {
    errors.push('תגובת הסוכן חייבת להכיל לפחות 10 תווים');
  }
  
  return errors;
};

  const toggleRuleExpansion = (ruleId) => {
    setExpandedRule(expandedRule === ruleId ? null : ruleId);
  };

  const handleEditRule = (rule) => {
    setEditingRule({
      ...rule,
      keyWords: Array.isArray(rule.keyWords) ? rule.keyWords : [rule.keyWords]
    });
    setExpandedRule(rule.ruleId);
  };

  const handleSaveEdit = async () => {
    if (!editingRule) return;

    // בדיקת תקינות לפני שמירה
    const errors = validateRuleData(editingRule);
    if (errors.length > 0) {
      await sweetAlertService.warning('שגיאה', '', errors);
      return;
    }

    const success = await onUpdateRule(editingRule.ruleId, {
      emotionPattern: editingRule.emotionPattern,
      keyWords: editingRule.keyWords.filter(kw => kw.trim()),
      agentType: editingRule.agentType,
      agentResponse: editingRule.agentResponse
    });

    if (success) {
      setEditingRule(null);
      setExpandedRule(null);
    }
  };

  const handleCancelEdit = () => {
    setEditingRule(null);
  };

  const handleAddNewRule = async () => {
    // בדיקת תקינות לפני הוספה
    const errors = validateRuleData(newRule);
    if (errors.length > 0) {
      await sweetAlertService.warning('שגיאה', '', errors);
      return;
    }

    const ruleData = {
      ...newRule,
      keyWords: newRule.keyWords.filter(kw => kw.trim())
    };

    const success = await onAddRule(ruleData);
    if (success) {
      setNewRule({
        emotionPattern: '',
        keyWords: [''],
        agentType: '',
        agentResponse: ''
      });
      setShowNewRuleForm(false);
    }
  };

  const addKeywordField = (isEditing = false) => {
    if (isEditing) {
      const currentKeywords = editingRule.keyWords;
      if (currentKeywords.length >= 10) {
        sweetAlertService.warning('מגבלה', 'ניתן להוסיף עד 10 מילות מפתח');
        return;
      }
      setEditingRule(prev => ({
        ...prev,
        keyWords: [...prev.keyWords, '']
      }));
    } else {
      const currentKeywords = newRule.keyWords;
      if (currentKeywords.length >= 10) {
        sweetAlertService.warning('מגבלה', 'ניתן להוסיף עד 10 מילות מפתח');
        return;
      }
      setNewRule(prev => ({
        ...prev,
        keyWords: [...prev.keyWords, '']
      }));
    }
  };

  const removeKeywordField = (index, isEditing = false) => {
    if (isEditing) {
      setEditingRule(prev => ({
        ...prev,
        keyWords: prev.keyWords.filter((_, i) => i !== index)
      }));
    } else {
      setNewRule(prev => ({
        ...prev,
        keyWords: prev.keyWords.filter((_, i) => i !== index)
      }));
    }
  };

  const updateKeyword = (index, value, isEditing = false) => {
    if (isEditing) {
      setEditingRule(prev => ({
        ...prev,
        keyWords: prev.keyWords.map((kw, i) => i === index ? value : kw)
      }));
    } else {
      setNewRule(prev => ({
        ...prev,
        keyWords: prev.keyWords.map((kw, i) => i === index ? value : kw)
      }));
    }
  };

  return (
    <div className="guidance-table-mobile">
      <div className="mobile-rules-container">
        {rules.map((rule) => (
          <div key={rule.ruleId} className="mobile-rule-card">
            {editingRule && editingRule.ruleId === rule.ruleId ? (
              // מצב עריכה
              <div className="mobile-rule-form">
                <h4>עריכת כלל</h4>
                
                <div className="form-group">
                  <label>רגש/מחשבה</label>
                  <select
                    value={editingRule.emotionPattern}
                    onChange={(e) => setEditingRule(prev => ({
                      ...prev,
                      emotionPattern: e.target.value
                    }))}
                    className="form-select mobile-select"
                    required
                  >
                    <option value="">בחר רגש</option>
                    {dropdownOptions.emotions.map(emotion => (
                      <option key={emotion} value={emotion}>{emotion}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>מילות מפתח</label>
                  <div className="keywords-container">
                    {editingRule.keyWords.map((keyword, index) => (
                      <div key={index} className="keyword-input-group">
                        <input
                          type="text"
                          value={keyword}
                          onChange={(e) => updateKeyword(index, e.target.value, true)}
                          className="form-input keyword-input"
                          placeholder="מילת מפתח"
                          maxLength="50"
                        />
                        {editingRule.keyWords.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeKeywordField(index, true)}
                            className="btn-remove-keyword"
                            title="הסר מילת מפתח"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addKeywordField(true)}
                      className="btn-add-keyword"
                      disabled={editingRule.keyWords.length >= 10}
                    >
                      + הוסף מילת מפתח ({editingRule.keyWords.length}/10)
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label>הסוכן</label>
                  <select
                    value={editingRule.agentType}
                    onChange={(e) => setEditingRule(prev => ({
                      ...prev,
                      agentType: e.target.value
                    }))}
                    className="form-select mobile-select"
                    required
                  >
                    <option value="">בחר סוכן</option>
                    {dropdownOptions.agentTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>הסוכן אומר</label>
                  <textarea
                    value={editingRule.agentResponse}
                    onChange={(e) => setEditingRule(prev => ({
                      ...prev,
                      agentResponse: e.target.value
                    }))}
                    className="form-textarea mobile-textarea"
                    rows="4"
                    placeholder="מה אומר הסוכן למטופל (לפחות 10 תווים)"
                    minLength="10"
                    maxLength="500"
                    required
                  />
                  <small className="text-muted">
                    {editingRule.agentResponse.length}/500 תווים
                  </small>
                </div>

                <div className="mobile-action-buttons">
                  <button
                    onClick={handleSaveEdit}
                    className="btn btn-success mobile-btn"
                  >
                    <FaSave /> שמור
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="btn btn-secondary mobile-btn"
                  >
                    <FaTimes /> ביטול
                  </button>
                </div>
              </div>
            ) : (
              // מצב צפייה
              <>
                <div 
                  className="mobile-rule-header"
                  onClick={() => toggleRuleExpansion(rule.ruleId)}
                >
                  <div className="rule-summary">
                    <span className="emotion-tag">{rule.emotionPattern}</span>
                    <span className="keywords-preview">
                      {Array.isArray(rule.keyWords) 
                        ? rule.keyWords.slice(0, 2).join(', ')
                        : rule.keyWords
                      }
                      {Array.isArray(rule.keyWords) && rule.keyWords.length > 2 && '...'}
                    </span>
                  </div>
                  <div className="expand-icon">
                    {expandedRule === rule.ruleId ? <FaChevronUp /> : <FaChevronDown />}
                  </div>
                </div>

                {expandedRule === rule.ruleId && (
                  <div className="mobile-rule-details">
                    <div className="detail-row">
                      <span className="detail-label">רגש/מחשבה:</span>
                      <span className="detail-value">{rule.emotionPattern}</span>
                    </div>
                    
                    <div className="detail-row">
                      <span className="detail-label">מילות מפתח:</span>
                      <span className="detail-value">
                        {Array.isArray(rule.keyWords) 
                          ? rule.keyWords.join(', ') 
                          : rule.keyWords
                        }
                      </span>
                    </div>
                    
                    <div className="detail-row">
                      <span className="detail-label">הסוכן:</span>
                      <span className="detail-value">{rule.agentType}</span>
                    </div>
                    
                    <div className="detail-row full-width">
                      <span className="detail-label">הסוכן אומר:</span>
                      <span className="detail-value agent-response">
                        {rule.agentResponse}
                      </span>
                    </div>

                    <div className="mobile-action-buttons">
                      <button
                        onClick={() => handleEditRule(rule)}
                        className="btn btn-primary mobile-btn"
                      >
                        <FaEdit /> עריכה
                      </button>
                      <button
                        onClick={() => onDeleteRule(rule.ruleId)}
                        className="btn btn-danger mobile-btn"
                      >
                        <FaTrash /> ביטול
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        ))}

        {/* טופס להוספת כלל חדש */}
        {showNewRuleForm && (
          <div className="mobile-rule-card new-rule-card">
            <div className="mobile-rule-form">
              <h4>כלל חדש</h4>
              
              <div className="form-group">
                <label>רגש/מחשבה</label>
                <select
                  value={newRule.emotionPattern}
                  onChange={(e) => setNewRule(prev => ({
                    ...prev,
                    emotionPattern: e.target.value
                  }))}
                  className="form-select mobile-select"
                  required
                >
                  <option value="">בחר רגש</option>
                  {dropdownOptions.emotions.map(emotion => (
                    <option key={emotion} value={emotion}>{emotion}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>מילות מפתח</label>
                <div className="keywords-container">
                  {newRule.keyWords.map((keyword, index) => (
                    <div key={index} className="keyword-input-group">
                      <input
                        type="text"
                        value={keyword}
                        onChange={(e) => updateKeyword(index, e.target.value)}
                        className="form-input keyword-input"
                        placeholder="מילת מפתח"
                        maxLength="50"
                      />
                      {newRule.keyWords.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeKeywordField(index)}
                          className="btn-remove-keyword"
                          title="הסר מילת מפתח"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addKeywordField()}
                    className="btn-add-keyword"
                    disabled={newRule.keyWords.length >= 10}
                  >
                    + הוסף מילת מפתח ({newRule.keyWords.length}/10)
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>הסוכן</label>
                <select
                  value={newRule.agentType}
                  onChange={(e) => setNewRule(prev => ({
                    ...prev,
                    agentType: e.target.value
                  }))}
                  className="form-select mobile-select"
                  required
                >
                  <option value="">בחר סוכן</option>
                  {dropdownOptions.agentTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>הסוכן אומר</label>
                <textarea
                  value={newRule.agentResponse}
                  onChange={(e) => setNewRule(prev => ({
                    ...prev,
                    agentResponse: e.target.value
                  }))}
                  className="form-textarea mobile-textarea"
                  rows="4"
                  placeholder="מה אומר הסוכן למטופל (לפחות 10 תווים)"
                  minLength="10"
                  maxLength="500"
                  required
                />
                <small className="text-muted">
                  {newRule.agentResponse.length}/500 תווים
                </small>
              </div>

              <div className="mobile-action-buttons">
                <button
                  onClick={handleAddNewRule}
                  className="btn btn-success mobile-btn"
                >
                  <FaSave /> שמור כלל חדש
                </button>
                <button
                  onClick={() => setShowNewRuleForm(false)}
                  className="btn btn-secondary mobile-btn"
                >
                  <FaTimes /> ביטול
                </button>
              </div>
            </div>
          </div>
        )}

        {/* כפתור להוספת כלל חדש */}
        {!showNewRuleForm && (
          <div className="add-rule-section mobile-add-section">
            <button
              onClick={() => setShowNewRuleForm(true)}
              className="btn btn-primary mobile-add-btn"
            >
              <FaPlus /> הוסף שורה
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default GuidanceTableMobile;