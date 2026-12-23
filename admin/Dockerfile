FROM node:22.23.4-alpine AS deps

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS build

WORKDIR /app

ARG APP_TITLE=Portfolio
ARG SITE_URL=http://localhost:3000
ENV APP_TITLE=$APP_TITLE
ENV SITE_URL=$SITE_URL
COPY . .
RUN npm run sync:env && npm run build

FROM nginx:1.29-alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/admin/browser /usr/share/nginx/html

EXPOSE 3001
