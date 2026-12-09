# syntax=docker/dockerfile:1
FROM node:18-alpine AS build
WORKDIR /app
RUN npm install -g pnpm@8
COPY app/package.json app/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY app/ ./
RUN pnpm build

FROM node:18-alpine AS runtime
WORKDIR /app
RUN npm install -g pnpm@8
COPY app/package.json app/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod
COPY --from=build /app/dist ./dist

EXPOSE 4000
ENV LOCAL=true
CMD ["node", "dist/main"]
