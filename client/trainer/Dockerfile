# שלב 1 – בניית האפליקציה
FROM node:20 AS build

WORKDIR /app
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

COPY package*.json ./

# העתקת קובץ env שמכיל REACT_APP_ משתנים
# COPY .env .env


RUN npm install

# קוד הפרויקט
COPY . .

# קוד משותף
# COPY ../commonClient ./commonClient
# COPY ../../../shared ./shared

# בניית Vite – מוציא ל־dist
RUN npm run build

# שלב 2 – שרת סטטי ל־production
FROM nginx:alpine

# העתקת הבנייה ל־nginx
COPY --from=build /app/dist /usr/share/nginx/html

# (אופציונלי – לקבצי SPA)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]