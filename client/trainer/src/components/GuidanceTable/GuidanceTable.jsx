import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import GuidanceTableDesktop from './GuidanceTableDesktop';
import GuidanceTableMobile from './GuidanceTableMobile';
import { guidanceTableAPI } from '../../services/guidanceTableService';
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
      }
    } catch (error) {
      console.error('Error initializing table:', error);
      toast.error('שגיאה בטעינת טבלת הכללים');
    } finally {
      setLoading(false);
    }
  };

  const loadDropdownOptions = async () => {
    try {
      const response = await guidanceTableAPI.getDropdownOptions();
      if (response.success) {
        setDropdownOptions(response.data);
      }
    } catch (error) {
      console.error('Error loading dropdown options:', error);
    }
  };

  const handleAddRule = async (ruleData) => {
    try {
      const response = await guidanceTableAPI.addRule(tableData._id, ruleData);
      if (response.success) {
        setRules(prev => [...prev, response.data]);
        
        // הודעת הצלחה פשוטה כמו שביקשת
        Swal.fire({
          title: 'השורה נשמרה בהצלחה',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error adding rule:', error);
      Swal.fire({
        title: 'שגיאה',
        text: 'שגיאה בהוספת כלל חדש',
        icon: 'error'
      });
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
        
        // הודעת הצלחה פשוטה כמו שביקשת
        Swal.fire({
          title: 'השורה נשמרה בהצלחה',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error updating rule:', error);
      Swal.fire({
        title: 'שגיאה',
        text: 'שגיאה בעדכון הכלל',
        icon: 'error'
      });
      return false;
    }
  };

  const handleDeleteRule = async (ruleId) => {
    try {
      // חלונית אישור לביטול בדיוק כמו שביקשת
      const result = await Swal.fire({
        title: 'האם אתה בטוח שאתה רוצה לבטל את השורה המסומנת?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'כן',
        cancelButtonText: 'לא',
        reverseButtons: true
      });

      if (result.isConfirmed) {
        const response = await guidanceTableAPI.cancelRule(tableData._id, ruleId);
        if (response.success) {
          setRules(prev => prev.filter(rule => rule.ruleId !== ruleId));
          
          Swal.fire({
            title: 'הכלל בוטל!',
            text: 'הכלל נשמר במסד הנתונים עם סימון מבוטל',
            icon: 'success',
            timer: 3000,
            showConfirmButton: false
          });
        }
      }
    } catch (error) {
      console.error('Error deleting rule:', error);
      Swal.fire({
        title: 'שגיאה',
        text: 'שגיאה בביטול הכלל',
        icon: 'error'
      });
    }
  };

  // פונקציה לפורמט תאריך בטוח
  const formatDate = (dateValue) => {
    if (!dateValue) {
      return new Date().toLocaleDateString('he-IL');
    }
    
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) {
      return new Date().toLocaleDateString('he-IL');
    }
    
    return date.toLocaleDateString('he-IL');
  };

  if (loading) {
    return (
      <div className="guidance-table-loading">
        <div className="spinner"></div>
        <p>טוען טבלת כללים...</p>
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
            <span>{formatDate(tableData?.lastUpdated)}</span>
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