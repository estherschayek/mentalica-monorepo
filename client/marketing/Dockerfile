
# ---------------------------
# Production Build Stage
# ---------------------------
FROM node:22 AS client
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
WORKDIR /app

# --- Build commonClient first (so dependencies like axios exist and assets are available) ---
COPY client/commonClient/package*.json ./commonClient/
RUN cd commonClient && npm install
COPY client/commonClient ./commonClient

# --- Build Marketing ---
COPY client/marketing/package*.json ./marketing/
# נוסיף ניקוי לפני ההתקנה
RUN rm -rf marketing/node_modules marketing/package-lock.json
RUN cd marketing && npm install
COPY client/marketing ./marketing
RUN cd marketing && npm run build

# --- Build Trainer ---
COPY client/trainer/package*.json ./trainer/
# נוסיף ניקוי לפני ההתקנה
RUN rm -rf trainer/node_modules trainer/package-lock.json
RUN cd trainer && npm install
# --- העתקת קבצים משותפים
COPY shared ./shared
COPY client/trainer ./trainer
RUN cd trainer && npm run build

# --- Build AI Agent ---
COPY client/ai-agent/ai-agent-gen/package*.json ./ai-agent-gen/
# נוסיף ניקוי לפני ההתקנה
RUN rm -rf ai-agent-gen/node_modules ai-agent-gen/package-lock.json
RUN cd ai-agent-gen && npm install
COPY client/ai-agent/ai-agent-gen ./ai-agent-gen
RUN cd ai-agent-gen && npm run build

# --- Build commonVideo first (so dependencies exist) ---
COPY client/video/commonVideo/package*.json ./commonVideo/
RUN cd commonVideo && npm install
COPY client/video/commonVideo ./commonVideo
    

# --- Build Video OneOne ---
COPY client/video/videoOneOne/package*.json ./videoOneOne/
RUN cd videoOneOne && npm install
COPY client/video/videoOneOne ./videoOneOne
RUN cd videoOneOne && npm run build

# --- Build Video Group ---
COPY client/video/videoGroup/package*.json ./videoGroup/
RUN cd videoGroup && npm install
COPY client/video/videoGroup ./videoGroup
RUN cd videoGroup && npm run build

# --- Build Admin ---
COPY client/admin/package*.json ./admin/
RUN cd admin && npm install
COPY client/admin ./admin
RUN cd admin && npm run build

# --- Build Chatbot ---
COPY client/chatbot2/package*.json ./chatbot2/
RUN cd chatbot2 && npm install
COPY client/chatbot2 ./chatbot2
RUN cd chatbot2 && npm run build


# ---------------------------
# Prepare final Marketing dist
# ---------------------------
WORKDIR /app/marketing
# העתקת build של Trainer ו-Agent Video לתוך Marketing dist
RUN mkdir -p dist/trainer && cp -r ../trainer/dist/* dist/trainer
RUN mkdir -p dist/ai-agent-gen && cp -r ../ai-agent-gen/dist/* dist/ai-agent-gen
RUN mkdir -p dist/videoOneOne && cp -r ../videoOneOne/dist/* dist/videoOneOne
RUN mkdir -p dist/videoGroup && cp -r ../videoGroup/dist/* dist/videoGroup
RUN mkdir -p dist/admin && cp -r ../admin/dist/* dist/admin
RUN mkdir -p dist/chatbot2 && cp -r ../chatbot2/dist/* dist/chatbot2

# ---------------------------
# Production NGINX stage
# ---------------------------
FROM nginx:alpine

# העתקת config של NGINX
COPY client/marketing/nginx.conf /etc/nginx/conf.d/default.conf
# העתקת כל התוכן של Marketing dist
COPY --from=client /app/marketing/dist /usr/share/nginx/html

EXPOSE 80 443

CMD ["nginx", "-g", "daemon off;"]