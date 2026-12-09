FROM node:22-alpine

# 런타임에 npm·corepack·yarn 이 필요 없어 이미지에서 제거한다.
# (취약점 검사에서 npm 동봉 cross-spawn 등이 Critical로 잡히는 것을 줄이기 위함)
RUN rm -rf /usr/local/lib/node_modules/npm \
           /usr/local/lib/node_modules/corepack \
           /usr/local/bin/npm /usr/local/bin/npx \
           /usr/local/bin/corepack /usr/local/bin/yarn \
           /usr/local/bin/yarnpkg /usr/local/bin/pnpx \
    && node -v

WORKDIR /app
COPY package.json server.mjs worker.bundle.mjs ./

ENV PORT=8000
ENV NODE_ENV=production
EXPOSE 8000

# 의존성 없음(단일 번들) — 빌드 단계에서 npm install 을 쓰지 않는다.
CMD ["node", "server.mjs"]
