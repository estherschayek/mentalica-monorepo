FROM node:20

WORKDIR /app

# Copy package files
COPY server/chatbot2/package*.json ./

# --- NETFREE CERT INTSALL ---
# ADD https://netfree.link/dl/unix-ca.sh /home/netfree-unix-ca.sh 
# RUN cat  /home/netfree-unix-ca.sh | sh
# ENV NODE_EXTRA_CA_CERTS=/etc/ca-bundle.crt
# ENV REQUESTS_CA_BUNDLE=/etc/ca-bundle.crt
# ENV SSL_CERT_FILE=/etc/ca-bundle.crt
# --- END NETFREE CERT INTSALL ---

# ---Disable SSL strict verification for NATIVE---
RUN npm config set strict-ssl false
# ---END disabling SSL strict verification NATIVE ---
     
# Production mode
ENV NODE_ENV=production

# Install dependencies
RUN npm ci --omit=dev

# Copy chatbot2 server files
COPY server/chatbot2/ ./

# Copy common server files (models, utils, etc.)
COPY server/commonServer/ /app/commonServer/

EXPOSE 3004

CMD ["npm", "run", "start"]
