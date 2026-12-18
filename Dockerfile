FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production PORTFOLIO_HOST=0.0.0.0 TRACERNEST_DATA_DIR=/tmp/portfolio-tracernest
COPY package*.json ./
RUN npm ci --ignore-scripts --omit=dev
COPY server.mjs ./
COPY docs ./docs
USER node
EXPOSE 4173
CMD ["node", "server.mjs"]
