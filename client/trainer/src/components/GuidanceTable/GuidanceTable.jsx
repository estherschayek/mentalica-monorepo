import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import GuidanceTableDesktop from './GuidanceTableDesktop';
import GuidanceTableMobile from './GuidanceTableMobile';
import { guidanceTableAPI } from '../../services/guidanceTableService';
import { sweetAlertService } from '../../services/sweetAlertService'; // ייבוא SweetAlert Service
import './GuidanceTable.css';

const GuidanceTable = ({ 
  therapistId, 
  flowRouteId, 
  therapistName, 
  therapistCode, 
  flowRouteName, 
  flowRouteCode 
}) => {
  const [tableData, setTableData] = useState(null);
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [dropdownOptions, setDropdownOptions] = useState({
    emotions: [],
    agentTypes: []
  });
  const [dropdownsLoaded, setDropdownsLoaded] = useState(false); 


  // זיהוי מסך נייד
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // טעינה ראשונית
  useEffect(() => {
    initializeTable();
    loadDropdownOptions();
  }, [therapistId, flowRouteId]);

  const initializeTable = async () => {
  try {
    setLoading(true);
    const response = await guidanceTableAPI.getOrCreateTable({
      therapistId,
      flowRouteId,
      therapistName,
      therapistCode,
      flowRouteName,
      flowRouteCode
    });

    if (response.success) {
      setTableData(response.data);
      setRules(response.data.rules ? response.data.rules.filter(rule => rule.isActive) : []);
      
      // טיפול בהודעות חדשות מהשרת
      if (response.isEmpty && response.message) {
        await sweetAlertService.warning('מידע', response.message);
      }
    } else {
      // טיפול בשגיאות
      await sweetAlertService.error('שגיאה', response.error || 'שגיאה בטעינת הנתונים');
    }
  } catch (error) {
    console.error('Error initializing table:', error);
    await sweetAlertService.error(
      'שגיאה', 
      'אירעה בעיה בטעינת הנתונים. נסה לרענן את הדף או פנה לתמיכה.'
    );
  } finally {
    setLoading(false);
  }
};

  const loadDropdownOptions = async () => {
  try {
    const response = await guidanceTableAPI.getDropdownOptions();
    if (response.success) {
      setDropdownOptions(response.data);
      setDropdownsLoaded(true); 
    }
  } catch (error) {
    console.error('Error loading dropdown options:', error);
    sweetAlertService.error('שגיאה', 'לא ניתן לטעון את רשימות האפשרויות');
  }
};

  const handleAddRule = async (ruleData) => {
    try {
      const response = await guidanceTableAPI.addRule(tableData._id, ruleData);
      if (response.success) {
        setRules(prev => [...prev, response.data]);
        
        await sweetAlertService.success('השורה נשמרה בהצלחה');
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error adding rule:', error);
      await sweetAlertService.error('שגיאה', 'שגיאה בהוספת כלל חדש');
      return false;
    }
  };

  const handleUpdateRule = async (ruleId, ruleData) => {
    try {
      const response = await guidanceTableAPI.updateRule(tableData._id, ruleId, ruleData);
      if (response.success) {
        setRules(prev => prev.map(rule => 
          rule.ruleId === ruleId ? { ...rule, ...ruleData } : rule
        ));
        
        // עדכון תאריך עדכון אחרון
        setTableData(prev => ({
          ...prev,
          updatedAt: new Date()
        }));
        
        await sweetAlertService.success('השורה נשמרה בהצלחה');
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error updating rule:', error);
      await sweetAlertService.error('שגיאה', 'שגיאה בעדכון הכלל');
      return false;
    }
  };

  const handleDeleteRule = async (ruleId) => {
    try {
      const confirmed = await sweetAlertService.confirmCancel(
        'האם אתה בטוח שאתה רוצה לבטל את השורה המסומנת?'
      );

      if (confirmed) {
        const response = await guidanceTableAPI.cancelRule(tableData._id, ruleId);
        if (response.success) {
          setRules(prev => prev.filter(rule => rule.ruleId !== ruleId));
          
          await sweetAlertService.cancelSuccess(
            'הכלל נשמר במסד הנתונים עם סימון מבוטל'
          );
        }
      }
    } catch (error) {
      console.error('Error deleting rule:', error);
      await sweetAlertService.error('שגיאה', 'שגיאה בביטול הכלל');
    }
  };

  const formatDate = (dateValue) => {
    let date;
    if (!dateValue) {
      date = new Date();
    } else {
      date = new Date(dateValue);
      if (isNaN(date.getTime())) {
        date = new Date();
      }
    }
    return date.toLocaleDateString('he-IL');
  };

 
  if (loading || !dropdownsLoaded) { 
  return (
    <div className="guidance-table-loading">
      <div className="spinner"></div>
      <p>טוען נתונים...</p>
    </div>
  );
}

  return (
    <div className="guidance-table-container">
      <div className="guidance-table-header">
        <h2>כללים והוראות דינמיות לסוכני AI</h2>
        <p>(לעריכה ע"י מטפל מוסמך ומנוסה)</p>
        
        <div className="table-info">
          <div className="info-row">
            <span>פרטי המטפל:</span>
            <span>{therapistName || 'מטפל דוגמה'} (קוד: {therapistCode || 'T001'})</span>
          </div>
          <div className="info-row">
            <span>פרטי נתב שיחות:</span>
            <span>{flowRouteName || 'נתב דוגמה'} (קוד: {flowRouteCode || 'F001'})</span>
          </div>
          <div className="info-row">
            <span>תאריך יצירה:</span>
            <span>{formatDate(tableData?.createdAt)}</span>
          </div>
          <div className="info-row">
            <span>עדכון אחרון:</span>
            <span>{formatDate(tableData?.updatedAt)}</span>
          </div>
        </div>
      </div>

      {isMobile ? (
        <GuidanceTableMobile
          rules={rules}
          dropdownOptions={dropdownOptions}
          onAddRule={handleAddRule}
          onUpdateRule={handleUpdateRule}
          onDeleteRule={handleDeleteRule}
        />
      ) : (
        <GuidanceTableDesktop
          rules={rules}
          dropdownOptions={dropdownOptions}
          onAddRule={handleAddRule}
          onUpdateRule={handleUpdateRule}
          onDeleteRule={handleDeleteRule}
        />
      )}
    </div>
  );
};

export default GuidanceTable;