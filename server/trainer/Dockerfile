FROM node:20

WORKDIR /app

COPY ./trainer/package.json ./
# --- NETFREE CERT INTSALL ---
# ADD https://netfree.link/dl/unix-ca.sh /home/netfree-unix-ca.sh 
# RUN cat  /home/netfree-unix-ca.sh | sh
# ENV NODE_EXTRA_CA_CERTS=/etc/ca-bundle.crt
# ENV REQUESTS_CA_BUNDLE=/etc/ca-bundle.crt
# ENV SSL_CERT_FILE=/etc/ca-bundle.crt
# --- END NETFREE CERT INTSALL ---

# ---Disable SSL strict verification for NATIVE---
# RUN npm config set strict-ssl false
# ENV NODE_TLS_REJECT_UNAUTHORIZED=0
# ---END disabling SSL strict verification NATIVE ---
     
# הפעלת production
ENV NODE_ENV=production

# Ensure package-lock.json is copied
COPY ./trainer/package-lock.json ./
# התקנה מדויקת
RUN npm ci --omit=dev

COPY ./trainer ./trainer
COPY ./commonServer ./commonServer


# התקנת PM2 גלובלית
RUN npm install pm2 -g

EXPOSE 3000

# הפעלת השרת עם PM2
CMD ["pm2-runtime", "start", "trainer/app.js", "--name", "trainer-app"]