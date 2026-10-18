FROM node:20-alpine

# Set working directory inside container
WORKDIR /app

# Copy root dependency manifests
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production || npm install --production

# Copy entire application source code
COPY . .

# Expose Render standard port
EXPOSE 10000

# Set environment variables
ENV PORT=10000
ENV NODE_ENV=production

# Start the InheritNext Node backend
CMD ["node", "server/index.js"]
