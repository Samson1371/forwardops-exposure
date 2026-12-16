FROM node:22-alpine

# No third-party dependencies: the service uses only the Node.js standard library,
# so nothing is fetched at run time.
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY test ./test

RUN mkdir -p /data && chown node:node /data

ENV NODE_ENV=production \
    PORT=8080 \
    DATA_DIR=/data \
    EXPOSURE_POLICY=weighted

USER node
EXPOSE 8080
CMD ["node", "src/server.js"]
