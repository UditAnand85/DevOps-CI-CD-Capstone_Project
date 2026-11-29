# ──────────────────────────────────────────────────────────────────────────────
# Stage 1 — Dependencies
# ──────────────────────────────────────────────────────────────────────────────
FROM node:22-alpine AS deps

WORKDIR /app

# Copy only package files first for better layer caching
COPY package.json package-lock.json* ./

# Install production dependencies only
RUN npm ci --omit=dev

# ──────────────────────────────────────────────────────────────────────────────
# Stage 2 — Final image
# ──────────────────────────────────────────────────────────────────────────────
FROM node:22-alpine AS runner

# Create a non-root user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

# Copy production node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy application source
COPY src ./src
COPY drizzle.config.js ./drizzle.config.js
COPY package.json ./

# Create uploads directory and assign ownership
RUN mkdir -p uploads && chown -R appuser:appgroup /app

USER appuser

# Expose the application port
EXPOSE 3000

# Health-check so orchestrators know when the app is ready
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/health || exit 1

# Start the server
CMD ["node", "src/index.js"]
