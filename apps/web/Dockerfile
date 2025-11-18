FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY apps/web/package*.json ./

# Install dependencies
RUN npm install

# Copy web source code
COPY apps/web .

# Build Next.js
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
