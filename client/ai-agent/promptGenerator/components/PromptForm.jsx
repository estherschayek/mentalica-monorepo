import React, { useState } from 'react';
import axios from 'axios';
import './PromptForm.css';

const PromptForm = () => {
  // State – store form data
  const [formData, setFormData] = useState({
    gender: '',
    age:0,
    birthYear: 0,
    distressField: '',
    distressDescription: '',
    previousConversationContext: '',
    openQuestion: '',
    userAnswer: ''
  });

  // State – store generated prompt
  const [generatedPrompt, setGeneratedPrompt] = useState('');

  // Function – calculate birth year from age
  const calculateBirthYear = (age) => {
    const currentYear = new Date().getFullYear();
    return age ? currentYear - age : '';
  };

  // Function – handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === 'age') {
      const birthYear = calculateBirthYear(value);
      setFormData(prev => ({ ...prev, birthYearCalculated: birthYear }));
    }
  };

  // Function – submit form data
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:3008/api/prompts', { ...formData });
      alert('Data saved successfully!');

      // Get generated prompt from server
      const promptRes = await axios.get(`http://localhost:3008/api/prompts/${response.data.data._id}`);
      setGeneratedPrompt(promptRes.data.prompt);
    } catch (error) {
      console.error('Error saving data:', error);
      alert('Error saving data.');
    }
  };

  return (
    <div className="popup">
      <form onSubmit={handleSubmit} className="form">

        <label>
          <span className="hint">Gender (Male/Female)</span>
          Gender:
          <input type="text" name="gender" value={formData.gender} onChange={handleChange} placeholder="Enter gender" />
        </label>

        <label>
          <span className="hint">Age</span>
          <input type="number" name="age" value={formData.age} onChange={handleChange} placeholder="Enter your age" />
        </label>

        <label>
          <span className="hint">Birth Year: {formData.birthYearCalculated}</span>
        </label>

        <label>
          <span className="hint">Area of distress</span>
          <input type="text" name="distressField" value={formData.distressField} onChange={handleChange} placeholder="Enter distress field" />
        </label>

        <label>
          <span className="hint">Details</span>
          <textarea name="distressDescription" value={formData.distressDescription} onChange={handleChange} placeholder="Describe the distress" />
        </label>

        <label>
          <span className="hint">Previous Chat</span>
          <textarea name="previousConversationContext" value={formData.previousConversationContext} onChange={handleChange} placeholder="Enter previous conversation context" />
        </label>

        <label>
          <span className="hint">Your Question</span>
          <textarea name="openQuestion" value={formData.openQuestion} onChange={handleChange} placeholder="Enter your open question" />
        </label>

        <label>
          <span className="hint">Your Answer</span>
          <textarea name="userAnswer" value={formData.userAnswer} onChange={handleChange} placeholder="Enter user answer" />
        </label>

        <button type="submit">Save</button>
      </form>

      {generatedPrompt && (
        <div className="generated-popup show">
          <h3>Generated Prompt:</h3>
          <pre>{generatedPrompt}</pre>
          <button onClick={() => setGeneratedPrompt('')}>Close</button>
        </div>
      )}
    </div>
  );
};

export default PromptForm;
