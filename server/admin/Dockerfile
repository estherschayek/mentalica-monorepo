FROM node:18-alpine

WORKDIR /app
# Copy package files
COPY server/admin/package.json ./package.json

# Ensure package-lock.json is copied
COPY server/admin/package-lock.json ./package-lock.json
# התקנה מדויקת
RUN npm ci --omit=dev

# Copy source code
COPY server/admin ./admin

# Copy commonServer code
COPY server/commonServer ./commonServer

# Install dependencies
RUN npm install

# Expose port
EXPOSE 3003

# Start the application
CMD ["npm", "start", "admin/index.js"]