FROM node:20-alpine

WORKDIR /app

# Install dependencies first for better caching
COPY package*.json ./
RUN npm install

# Copy application source code
COPY . .

# Assume standard node port is 3000
EXPOSE 3000

CMD ["npm", "start"]
