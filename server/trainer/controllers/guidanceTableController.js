class GuidanceTableController {
  getOrCreateGuidanceTable(req, res) {
    res.json({ 
      success: true, 
      data: { 
        _id: 'temp123',
        rules: [],
        therapistName: req.body.therapistName || 'מטפל דוגמה',
        flowRouteName: req.body.flowRouteName || 'נתב דוגמה'
      } 
    });
  }

  addRule(req, res) {
    const newRule = {
      ruleId: Date.now().toString(),
      ...req.body
    };
    res.json({ success: true, data: newRule });
  }

  updateRule(req, res) {
    res.json({ success: true, data: req.body });
  }

  cancelRule(req, res) {
    res.json({ success: true });
  }

  getActiveRules(req, res) {
    res.json({ success: true, data: { rules: [] } });
  }

  getDropdownOptions(req, res) {
    res.json({ 
      success: true, 
      data: {
        emotions: ['כעס', 'עצב', 'חרדה', 'שמחה', 'פחד'],
        agentTypes: ['מקשיב', 'מטפל', 'יועץ', 'תומך', 'מנחה']
      }
    });
  }
}

module.exports = new GuidanceTableController();