FROM node:18-alpine

WORKDIR /app
# Copy package files
COPY server/chatbot2/package.json ./package.json

# Ensure package-lock.json is copied
COPY server/chatbot2/package-lock.json ./package-lock.json
# התקנה מדויקת
RUN npm ci --omit=dev

# Copy source code
COPY server/chatbot2 ./chatbot2

# Copy commonServer code
COPY server/commonServer ./commonServer

# Install dependencies
RUN npm install

# Expose port
EXPOSE 3005

# Start the application
CMD ["npm", "start"]