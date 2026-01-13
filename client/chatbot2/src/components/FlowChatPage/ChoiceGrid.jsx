const ChoiceGrid=({ options, disabled, onChoose }) =>{
    if (!options?.length) {
      return (
        <div className="cb-hint" style={{ 
          textAlign: "center", 
          padding: "16px",
          color: "var(--muted)",
          fontSize: "14px"
        }}>
          אין אפשרויות זמינות
        </div>
      );
    }
    return (
      <div className="cb-choices">
        {options.map((opt, index) => {
          const id = typeof opt === "string" ? opt : (opt.id || `option-${index}`);
          const label = typeof opt === "string" ? opt : (opt.label || opt.text || opt.id || `אפשרות ${index + 1}`);
          return (
            <button
              key={id}
              className="cb-choiceBtn"
              disabled={disabled}
              onClick={() => onChoose(opt)}
              style={{
                color: "var(--text)",
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                border: "1px solid var(--border)",
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
    );
  }
  export default ChoiceGrid;