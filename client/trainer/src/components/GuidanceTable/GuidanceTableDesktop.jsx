import React, { useState } from 'react';
import { FaPlus, FaEdit, FaTrash, FaSave, FaTimes } from 'react-icons/fa';
import { sweetAlertService } from '../../services/sweetAlertService'; // ייבוא SweetAlert Service

const GuidanceTableDesktop = ({ 
  rules, 
  dropdownOptions, 
  onAddRule, 
  onUpdateRule, 
  onDeleteRule 
}) => {
  const [editingRule, setEditingRule] = useState(null);
  const [newRule, setNewRule] = useState({
    emotionPattern: '',
    keyWords: [''],
    agentType: '',
    agentResponse: ''
  });
  const [showNewRuleForm, setShowNewRuleForm] = useState(false);

  // validation מחוזק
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
  const handleEditRule = (rule) => {
    setEditingRule({
      ...rule,
      keyWords: Array.isArray(rule.keyWords) ? rule.keyWords : [rule.keyWords]
    });
  };

  const handleSaveEdit = async () => {
    if (!editingRule) return;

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
    }
  };

  const handleCancelEdit = () => {
    setEditingRule(null);
  };

  const handleAddNewRule = async () => {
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
    <div className="guidance-table-desktop">
      <div className="table-container">
        <table className="guidance-table">
          <thead>
            <tr>
              <th>רגש או דפוס חשיבה מזוהה</th>
              <th>מילות מפתח</th>
              <th>בחירת סוכן</th>
              <th>מה אומר הסוכן למטופל</th>
              <th>פעולות</th>
            </tr>
          </thead>
          <tbody>
            {rules.map((rule) => (
              <tr key={rule.ruleId}>
                {editingRule && editingRule.ruleId === rule.ruleId ? (
                  // מצב עריכה
                  <>
                    <td>
                      <select
                        value={editingRule.emotionPattern}
                        onChange={(e) => setEditingRule(prev => ({
                          ...prev,
                          emotionPattern: e.target.value
                        }))}
                        className="form-select"
                        required
                      >
                        <option value="">בחר רגש</option>
                        {dropdownOptions.emotions.map(emotion => (
                          <option key={emotion} value={emotion}>{emotion}</option>
                        ))}
                      </select>
                    </td>
                    <td>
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
                    </td>
                    <td>
                      <select
                        value={editingRule.agentType}
                        onChange={(e) => setEditingRule(prev => ({
                          ...prev,
                          agentType: e.target.value
                        }))}
                        className="form-select"
                        required
                      >
                        <option value="">בחר סוכן</option>
                        {dropdownOptions.agentTypes.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <textarea
                        value={editingRule.agentResponse}
                        onChange={(e) => setEditingRule(prev => ({
                          ...prev,
                          agentResponse: e.target.value
                        }))}
                        className="form-textarea"
                        rows="3"
                        placeholder="מה אומר הסוכן למטופל (לפחות 10 תווים)"
                        minLength="10"
                        maxLength="500"
                        required
                      />
                      <small className="text-muted">
                        {editingRule.agentResponse.length}/500 תווים
                      </small>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          onClick={handleSaveEdit}
                          className="btn btn-success btn-sm"
                          title="שמור שינויים"
                        >
                          <FaSave />
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="btn btn-secondary btn-sm"
                          title="ביטול עריכה"
                        >
                          <FaTimes />
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  // מצב צפייה
                  <>
                    <td>{rule.emotionPattern}</td>
                    <td>
                      <div className="keywords-display">
                        {Array.isArray(rule.keyWords) 
                          ? rule.keyWords.join(', ') 
                          : rule.keyWords
                        }
                      </div>
                    </td>
                    <td>{rule.agentType}</td>
                    <td className="agent-response">{rule.agentResponse}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          onClick={() => handleEditRule(rule)}
                          className="btn btn-primary btn-sm"
                          title="עריכת כלל"
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => onDeleteRule(rule.ruleId)}
                          className="btn btn-danger btn-sm"
                          title="ביטול כלל"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}

            {/* שורה להוספת כלל חדש */}
            {showNewRuleForm && (
              <tr className="new-rule-row">
                <td>
                  <select
                    value={newRule.emotionPattern}
                    onChange={(e) => setNewRule(prev => ({
                      ...prev,
                      emotionPattern: e.target.value
                    }))}
                    className="form-select"
                    required
                  >
                    <option value="">בחר רגש</option>
                    {dropdownOptions.emotions.map(emotion => (
                      <option key={emotion} value={emotion}>{emotion}</option>
                    ))}
                  </select>
                </td>
                <td>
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
                </td>
                <td>
                  <select
                    value={newRule.agentType}
                    onChange={(e) => setNewRule(prev => ({
                      ...prev,
                      agentType: e.target.value
                    }))}
                    className="form-select"
                    required
                  >
                    <option value="">בחר סוכן</option>
                    {dropdownOptions.agentTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <textarea
                    value={newRule.agentResponse}
                    onChange={(e) => setNewRule(prev => ({
                      ...prev,
                      agentResponse: e.target.value
                    }))}
                    className="form-textarea"
                    rows="3"
                    placeholder="מה אומר הסוכן למטופל (לפחות 10 תווים)"
                    minLength="10"
                    maxLength="500"
                    required
                  />
                  <small className="text-muted">
                    {newRule.agentResponse.length}/500 תווים
                  </small>
                </td>
                <td>
                  <div className="action-buttons">
                    <button
                      onClick={handleAddNewRule}
                      className="btn btn-success btn-sm"
                      title="שמור כלל חדש"
                    >
                      <FaSave />
                    </button>
                    <button
                      onClick={() => setShowNewRuleForm(false)}
                      className="btn btn-secondary btn-sm"
                      title="ביטול"
                    >
                      <FaTimes />
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* כפתור להוספת שורה חדשה */}
        {!showNewRuleForm && (
          <div className="add-rule-section">
            <button
              onClick={() => setShowNewRuleForm(true)}
              className="btn btn-primary"
            >
              <FaPlus /> הוסף שורה
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default GuidanceTableDesktop;