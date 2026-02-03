const SelectOrganization = ({ isLoading, organizations, onSelect }) => {
    console.log("🔵 SelectOrganization rendered, organizations:", organizations);
    
    return (
      <>
        <h2 style={{ paddingTop: "50px" }}>בחר/י ארגון</h2>
        {organizations.length === 0 ? (
          <div style={{ padding: 20, textAlign: "center", color: "#666" }}>
            אין ארגונים זמינים
            <div style={{ marginTop: 10, fontSize: 12, color: "#999" }}>
              טוען ארגונים...
            </div>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {organizations.map((org) => {
              const orgId = org._id || org.id;
              const orgName = org.nameHeb || org.nameEng || "ארגון ללא שם";
              console.log("🔵 Rendering org:", orgId, orgName);
              return (
                <button
                  key={orgId}
                  onClick={() => {
                    console.log("🔵 Organization clicked:", orgId, orgName);
                    onSelect(orgId);
                  }}
                  disabled={isLoading}
                  style={{ 
                    padding: 15, 
                    textAlign: "right",
                    fontSize: 16,
                    cursor: isLoading ? "not-allowed" : "pointer",
                  }}
                >
                  {orgName}
                </button>
              );
            })}
          </div>
        )}
      </>
    );
}

export default SelectOrganization;