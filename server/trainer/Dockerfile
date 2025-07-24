FROM node:20

WORKDIR /app

COPY package*.json ./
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
RUN npm install

COPY . .

EXPOSE 3004

CMD ["npm", "run", "start"]



