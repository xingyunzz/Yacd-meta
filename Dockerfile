FROM --platform=$BUILDPLATFORM node:24.24.0-alpine AS builder
WORKDIR /app

COPY bun.lock package.json ./
RUN npm install --global "$(node -p 'require("./package.json").packageManager')" \
  && bun install --frozen-lockfile

COPY . .
RUN bun run build && rm -f public/*.map

FROM --platform=$TARGETPLATFORM nginx:alpine
COPY docker/nginx-default.conf /etc/nginx/conf.d/default.conf
RUN rm -rf /usr/share/nginx/html/*
COPY --from=builder /app/public /usr/share/nginx/html
ENV YACD_DEFAULT_BACKEND "http://127.0.0.1:9090"
ADD docker-entrypoint.sh /
CMD ["/docker-entrypoint.sh"]
