export const LanguageService = {
  scriptLoaded: false,
  translatorReady: false,

  // Initialize Google Translate script
  initGoogleTranslate() {
    if (this.scriptLoaded) return;
    
    this.scriptLoaded = true;

    // Add the callback function to window
    window.googleTranslateElementInit = () => {
      if (this.translatorReady) return;
      this.translatorReady = true;

      new window.google.translate.TranslateElement(
        {
          pageLanguage: 'he',
          includedLanguages: 'en,he',
          autoDisplay: false,
        },
        'google_translate_element'
      );
    };

    // Load the script
    const script = document.createElement('script');
    script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    document.body.appendChild(script);
  },

  getLanguage() {
    return localStorage.getItem('app_language') || 'he';
  },

  setLanguage(lang) {
    localStorage.setItem('app_language', lang);
    this.updateGoogleTranslate(lang);
    window.dispatchEvent(new CustomEvent('languageChanged', { detail: lang }));
  },

  updateGoogleTranslate(lang) {
    // Wait for Google Translate to be ready
    const attemptUpdate = () => {
      const iframe = document.querySelector('iframe.goog-te-menu-frame');
      if (!iframe) {
        // Try again after a short delay
        setTimeout(attemptUpdate, 200);
        return;
      }

      try {
        const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
        const langButton = Array.from(
          iframeDoc.querySelectorAll('.goog-te-menu2-item span.text')
        ).find((el) =>
          el.innerText.toLowerCase().includes(lang === 'he' ? 'hebrew' : 'english')
        );

        if (langButton) {
          langButton.click();
        }
      } catch (error) {
        console.warn('Could not update Google Translate:', error);
      }
    };

    attemptUpdate();
  },
};