import React, { useMemo } from "react";
const API_ROOT = import.meta.env.VITE_CHATBOT_API_URL || "/api/chatbot";
const UPLOADS_BASE = import.meta.env.VITE_UPLOADS_BASE || "api/trainer";
const UploadCard=({ action, onContinue, disabled }) =>{
    const c = action?.content || {};
    const caption = c.caption || c.text || "העלאה";
    const imgUrl = c.imageUrl;
    const imageBase64 = c.imageBase64 || c.base64 || c.image; // Check for base64 data in various fields
    
    // Resolve image URL - handle base64, full URLs, and relative paths
    const resolvedImgUrl = useMemo(() => {
      const normalizeUploadsBase = () => {
        let base = String(UPLOADS_BASE || "").trim();
        const origin = window.location.origin;

        if (!base) return origin;
        if (base === "api/trainer" || base.includes("/api/trainer")) {
          return origin;
        }
        if (base.startsWith("/")) {
          return `${origin}${base}`;
        }
        if (!/^https?:\/\//i.test(base)) {
          const isLocalhost = /^localhost(:\d+)?/i.test(base);
          base = `${isLocalhost ? "http" : "https"}://${base}`;
        }
        return base.replace(/\/$/, "");
      };

      const uploadsBase = normalizeUploadsBase();

      // Priority 1: If base64 data is provided directly, use it as data URL
      if (imageBase64) {
        // Check if it already has data: prefix
        if (typeof imageBase64 === 'string' && imageBase64.startsWith("data:")) {
          return imageBase64;
        }
        // Otherwise, assume it's base64 string and add data URL prefix
        // Detect image type: /9j/ = JPEG, iVBORw0KGgo = PNG
        let imageType = 'image/jpeg'; // default
        if (typeof imageBase64 === 'string') {
          if (imageBase64.startsWith('iVBORw0KGgo') || imageBase64.includes('PNG')) {
            imageType = 'image/png';
          } else if (imageBase64.startsWith('/9j/') || imageBase64.includes('JPEG') || imageBase64.includes('JFIF')) {
            imageType = 'image/jpeg';
          }
          return `data:${imageType};base64,${imageBase64}`;
        }
      }
      
      // Priority 2: If imageUrl is provided
      if (imgUrl) {
        console.log("imgUrl", imgUrl);
        // If it's already a data URL, use it as-is
        if (imgUrl.startsWith("data:")) {
          return imgUrl;
        }
        
        // If it's a localhost URL, replace with the appropriate base
        if (imgUrl.includes("localhost:3000") || imgUrl.includes("localhost:3004") || imgUrl.includes("localhost:3005")) {
          return imgUrl
            .replace("http://localhost:3000", uploadsBase)
            .replace("http://localhost:3004", API_ROOT)
            .replace("http://localhost:3005", API_ROOT);
        }
        
        // If it's already a full URL (http/https), use it as-is
        if (imgUrl.startsWith("http://") || imgUrl.startsWith("https://")) {
          return imgUrl;
        }
        
        // If it's a relative uploads path, use uploads base
        if (imgUrl.startsWith("/uploads")) {
          if (uploadsBase.endsWith("/uploads")) {
            return `${uploadsBase}${imgUrl.slice("/uploads".length)}`;
          }
          return `${uploadsBase}${imgUrl}`;
        }

        // If it's a relative path (starts with /), prepend API_ROOT
        if (imgUrl.startsWith("/")) {
          return `${API_ROOT}${imgUrl}`;
        }
        
        // Otherwise, prepend API_ROOT with a slash
        return `${API_ROOT}/${imgUrl}`;
      }
      
      return null;
    }, [imgUrl, imageBase64]);
  
    return (
      <div className="cb-card">
        
  
        {resolvedImgUrl && (
          <div className="cb-imageWrap">
            <img 
              className="cb-image" 
              src={resolvedImgUrl} 
              alt={caption || "upload prompt"}
              onError={(e) => {
                console.error("Failed to load image:", resolvedImgUrl);
                e.target.style.display = "none";
              }}
              style={{
                maxWidth: "100%",
                height: "auto",
                display: "block"
              }}
            />
          </div>
        )}
  
       
  
        <button 
          className="cb-btn cb-btn--primary" 
          onClick={onContinue} 
          disabled={disabled}
          style={{ color: "white" }}
        >
          דלג/המשך
        </button>
      </div>
    );
  }

  export default UploadCard;