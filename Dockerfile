# ---------- Base Stage ----------
FROM node:18-alpine AS base

WORKDIR /usr/src/app
COPY package*.json ./

# Install dependencies
RUN npm install

# ---------- Development Stage ----------
FROM base AS development
WORKDIR /usr/src/app
COPY . .

# Expose app port
EXPOSE 3008

# Start with nodemon (live reload)
CMD ["npm", "run", "dev"]

# ---------- Build Stage ----------
FROM base AS build
WORKDIR /usr/src/app
COPY . .
RUN npm run build

# ---------- Production Stage ----------
FROM node:18-alpine AS production
WORKDIR /usr/src/app

# Copy compiled JS files and package files only
COPY --from=build /usr/src/app/dist ./dist
COPY package*.json ./

# Install only production dependencies
RUN npm install --omit=dev

EXPOSE 3008
CMD ["node", "dist/index.js"]
