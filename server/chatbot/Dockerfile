FROM node:18-alpine

WORKDIR /app
# Copy package files
COPY server/chatbot/package.json ./package.json

# Ensure package-lock.json is copied
COPY server/chatbot/package-lock.json ./package-lock.json
# התקנה מדויקת
RUN npm ci --omit=dev

# Copy source code
COPY server/chatbot ./chatbot

# Copy commonServer code
COPY server/commonServer ./commonServer

# Install dependencies
RUN npm install

# Expose port
EXPOSE 3005

# Start the application
CMD ["npm", "start"]