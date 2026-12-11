FROM node:22-alpine AS frontend-build
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
ARG VITE_API_URL=/api
ARG VITE_GOOGLE_URL=/oauth2/authorization/google
ARG VITE_CONTACT_EMAIL=
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_GOOGLE_URL=${VITE_GOOGLE_URL}
ENV VITE_CONTACT_EMAIL=${VITE_CONTACT_EMAIL}
RUN npm run build

FROM nginx:stable-alpine AS web
COPY backend/docker/nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=frontend-build /app/dist /usr/share/nginx/html
EXPOSE 80
