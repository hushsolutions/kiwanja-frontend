# Dockerfile for a Next.js application
# Use a compatible Node.js version (18.x or higher)
FROM node:18 AS builder

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application
COPY . .

# Build the app
RUN npm run build

# Use a smaller image for production
FROM node:18-slim

WORKDIR /app

# Copy built files from the builder stage
COPY --from=builder /app/.next /app/.next
COPY --from=builder /app/public /app/public
COPY --from=builder /app/package.json /app/package.json

# Install production dependencies
RUN npm install --only=production

# Expose the port the app will run on
EXPOSE 3000

# Start the app
CMD ["npm", "start"]
