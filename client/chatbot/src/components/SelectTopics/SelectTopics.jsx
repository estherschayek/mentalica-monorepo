import styles from "./SelectTopics.module.scss";

const SelectTopics = ({ gender, isLoading, topics, selectedMainTopic, selectedSubTopic, onSelectMainTopic, onSelectSubTopic, onContinue, onBack }) => {
    console.log("🔵 SelectTopics rendered, topics:", topics, "selectedMainTopic:", selectedMainTopic, "selectedSubTopic:", selectedSubTopic);
    
    // Extract main topics from the topics array
    const mainTopics = topics
      .map(topicObj => {
        if (typeof topicObj === 'string') {
          return topicObj;
        }
        return topicObj.topic;
      })
      .filter(Boolean);
  
    // Get sub-topics for the selected main topic
    const getSubTopicsForMainTopic = (mainTopic) => {
      const topicObj = topics.find(t => {
        if (typeof t === 'string') {
          return t === mainTopic;
        }
        return t.topic === mainTopic;
      });
      
      if (!topicObj || typeof topicObj === 'string') {
        return [];
      }
      
      return Array.isArray(topicObj.subTopics) ? topicObj.subTopics : [];
    };
  
    const subTopics = selectedMainTopic ? getSubTopicsForMainTopic(selectedMainTopic) : [];
  
    // Step 1: Select main topic
    if (!selectedMainTopic) {
        return (
          <div className={styles.container}>
            <div className={styles.header}>
              {gender === "זכר" ? <h2>איך אתה מרגיש עכשיו ?</h2> : gender === "נקבה" ? <h2>איך את מרגישה עכשיו ?</h2> : <h2>איך אתה/את מרגיש/ה עכשיו?</h2>}
            </div>
            
            {mainTopics.length === 0 ? (
              <div className={styles.emptyState}>
                <div className={styles.message}>אין נושאים זמינים</div>
                <div className={styles.subMessage}>Topics array length: {topics.length}</div>
              </div>
            ) : (
              <>
                <div className={styles.topicsGrid}>
                  {mainTopics.map((mainTopic, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        console.log("🔵 Main topic clicked:", mainTopic);
                        onSelectMainTopic(mainTopic);
                      }}
                      disabled={isLoading}
                      className={styles.topicButton}
                    >
                      {mainTopic}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        );
    }
   
    // Step 2: Select sub-topic
    return (
        <div className={styles.container}>
          <div className={styles.backButtonContainer}>
            <button
              onClick={onBack}
              disabled={isLoading}
              className={styles.backButton}
            >
              ← חזור
            </button>
            <div className={styles.selectedMainTopic}>
              הרגשה עכשוית: <strong>{selectedMainTopic}</strong>
            </div>
          </div>
          
          <div className={styles.header}>
            {gender === "זכר" ? <h2>פרט קצת יותר את מה שאתה מרגיש </h2> : gender === "נקבה" ? <h2>פרטי קצת יותר את מה שאת מרגישה </h2> : <h2>פרט/י קצת יותר את מה שאתה/את מרגיש/ה </h2>}
          </div>

          {subTopics.length === 0 ? (
            <>
              <div className={styles.emptyState}>
                <div className={styles.message}>
                  אין תת נושאים זמינים עבור "{selectedMainTopic}"
                </div>
                <div className={styles.subMessage}>
                  תוכל/י להמשיך עם הנושא הראשי בלבד
                </div>
              </div>
              <div className={styles.footer}>
                <button
                  onClick={() => {
                    console.log("🔵 Continue clicked with main topic only:", selectedMainTopic);
                    onContinue();
                  }}
                  disabled={isLoading}
                  className={styles.continueButtonMainOnly}
                >
                  {isLoading ? "טוען…" : "המשך עם הנושא הראשי"}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className={styles.topicsGrid}>
                {subTopics.map((subTopic, idx) => {
                  const isSelected = selectedSubTopic === subTopic;
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        console.log("🔵 Sub-topic clicked:", subTopic);
                        onSelectSubTopic(subTopic);
                      }}
                      disabled={isLoading}
                      className={`${styles.topicButton} ${isSelected ? styles.topicButtonSelected : ''}`}
                    >
                      {subTopic}
                    </button>
                  );
                })}
              </div>
              <div className={styles.footer}>
                <button
                  onClick={() => {
                    console.log("🔵 Continue clicked, selectedMainTopic:", selectedMainTopic, "selectedSubTopic:", selectedSubTopic);
                    onContinue();
                  }}
                  disabled={isLoading || !selectedSubTopic}
                  className={styles.continueButton}
                >
                  {isLoading ? "טוען…" : "המשך"}
                </button>
              </div>
            </>
          )}
        </div>
    )
}

export default SelectTopics;