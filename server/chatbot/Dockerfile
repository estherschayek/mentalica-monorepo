FROM node:18-alpine

WORKDIR /app

# Copy package files first
COPY server/chatbot/package.json ./package.json
COPY server/chatbot/package-lock.json ./package-lock.json

# Copy source code
COPY server/chatbot ./chatbot

# Copy commonServer code
COPY server/commonServer ./commonServer

# Install all dependencies (production only)
# Using npm install instead of npm ci because package-lock.json may be missing some dependencies
RUN npm install --omit=dev --no-audit --no-fund

# Expose port
EXPOSE 3005

# Start the application
CMD ["npm", "start"]