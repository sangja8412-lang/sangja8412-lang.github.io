FROM node:22-alpine
WORKDIR /app
COPY package.json server.mjs worker.bundle.mjs ./
ENV PORT=8000
EXPOSE 8000
CMD ["node", "server.mjs"]
