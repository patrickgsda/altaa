FROM node:20-alpine

# Install OpenSSL 3 for Prisma
RUN apk add --no-cache openssl

WORKDIR /app

# Copy package files
COPY apps/api/package*.json ./

# Copy prisma schema from root
COPY prisma ./prisma

# Install dependencies
RUN npm install

# Copy API source code
COPY apps/api .

# Generate Prisma Client
RUN npx prisma generate

# Build TypeScript
RUN npm run build

EXPOSE 4000

CMD ["npm", "start"]
