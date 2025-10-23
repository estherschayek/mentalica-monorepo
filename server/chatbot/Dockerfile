FROM node:20

# עבודה בתוך /app
WORKDIR /app
# --- NETFREE CERT INSTALL ---
ADD https://netfree.link/dl/unix-ca.sh /home/netfree-unix-ca.sh
RUN cat /home/netfree-unix-ca.sh | sh
ENV NODE_EXTRA_CA_CERTS=/etc/ca-bundle.crt
ENV REQUESTS_CA_BUNDLE=/etc/ca-bundle.crt
ENV SSL_CERT_FILE=/etc/ca-bundle.crt
# --- END NETFREE CERT INSTALL ---


# העתקת כל קבצי package.json (chatbot + commonServer) להתקנת תלויות
  # אם יש package.json ראשי בפרויקט
COPY package*.json ./         
COPY chatbot/package*.json ./chatbot/
COPY commonServer/package*.json ./commonServer/

# התקנת כל התלויות
RUN npm install --omit=dev

# העתקת הקוד כולו (chatbot + commonServer)
COPY chatbot/ ./chatbot/
COPY commonServer/ ./commonServer/

# הפעלת production
ENV NODE_ENV=production

# הפורט שבו השרת רץ
EXPOSE 3000

# WORKDIR ל־chatbot לפני הריצה
WORKDIR /app/chatbot

CMD ["npm", "run", "start"]
