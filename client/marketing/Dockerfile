# Dockerfile for building and serving the marketing site with trainer integration

FROM node:20 AS build

# --- NETFREE CERT INTSALL ---
# ADD https://netfree.link/dl/unix-ca.sh /home/netfree-unix-ca.sh 
# RUN cat  /home/netfree-unix-ca.sh | sh
# ENV NODE_EXTRA_CA_CERTS=/etc/ca-bundle.crt
# ENV REQUESTS_CA_BUNDLE=/etc/ca-bundle.crt
# ENV SSL_CERT_FILE=/etc/ca-bundle.crt
# --- END NETFREE CERT INTSALL ---

# ---Disable SSL strict verification for NATIVE---
    RUN npm config set strict-ssl false
    ENV NODE_TLS_REJECT_UNAUTHORIZED=0
    # ---END disabling SSL strict verification NATIVE ---

# שלב marketing
WORKDIR /app/marketing
COPY ./marketing/package*.json ./
RUN npm install
COPY ./marketing ./
RUN npm run build

# שלב trainer
WORKDIR /app/trainer
COPY ./trainer/package*.json ./
RUN npm install
COPY ./trainer ./
RUN npm run build

# העתקת build של trainer ל־marketing/dist/trainer
# RUN mkdir -p /app/marketing/dist/trainer && cp -r dist/* /app/marketing/dist/trainer

# שלב העתקת DIST של trainer לתוך שיווקי
RUN mkdir -p /app/marketing/dist/trainer && cp -r /app/trainer/dist/* /app/marketing/dist/trainer


# שלב nginx
FROM nginx:alpine
COPY ./marketing/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/marketing/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
