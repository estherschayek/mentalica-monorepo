FROM node:20
WORKDIR /app
# --- NETFREE CERT INSTALL ---
ADD https://netfree.link/dl/unix-ca.sh /home/netfree-unix-ca.sh
RUN cat /home/netfree-unix-ca.sh | sh
ENV NODE_EXTRA_CA_CERTS=/etc/ca-bundle.crt
ENV REQUESTS_CA_BUNDLE=/etc/ca-bundle.crt
ENV SSL_CERT_FILE=/etc/ca-bundle.crt
# --- END NETFREE CERT INSTALL ---


# 1) תלויות "משותפות" בשורש – זה ה-Mongoose/Dotenv שכולם ישתמשו בו
RUN npm install mongoose dotenv

# 2) מתקינים את דיפנדנסיז של השירות (ישארו כל השאר)
COPY notificationCenter/package*.json ./notificationCenter/
RUN cd notificationCenter && npm ci --omit=dev || (cd notificationCenter && npm install --omit=dev)

# 3) קוד המקור
COPY notificationCenter ./notificationCenter
COPY commonServer ./commonServer

# 4) מסירים כפילויות כדי למנוע שני מופעי mongoose/dotenv
RUN rm -rf /app/notificationCenter/node_modules/mongoose /app/notificationCenter/node_modules/dotenv

# 5) ודאות שהחיפוש קודם לשורש
ENV NODE_PATH=/app/node_modules

WORKDIR /app/notificationCenter
EXPOSE 3000
CMD ["npm","start"]
