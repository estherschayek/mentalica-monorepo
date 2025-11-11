FROM node:20-alpine

WORKDIR /app
# Copy package files
COPY package*.json ./
RUN npm cache clean --force
# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Create summaries directory
RUN mkdir -p summaries

# Expose port
EXPOSE 3001

# Start the application
CMD ["npm", "start"]