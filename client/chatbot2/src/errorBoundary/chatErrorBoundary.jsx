import React, { Component } from 'react';


// יצירת קומפוננטת ErrorBoundary
class ChatErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    // עדכון מצב כאשר מתקבלת שגיאה
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // כאן אפשר לשלוח לוגים לשרת או console
    console.error('Error caught in ChatErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      // UI מותאם להצגת שגיאה
      return (
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <h2>אירעה שגיאה בזמן טעינת הצ׳אט</h2>
          <pre>{this.state.error?.message}</pre>
          <button onClick={() => window.location.reload()}>נסה שוב</button>
        </div>
      );
    }

    return this.props.children; 
  }
}

export default ChatErrorBoundary;