FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Angular application builder can output either dist/<app>/ or dist/<app>/browser
RUN if [ -d "/app/dist/bus-app/browser" ]; then \
      cp -r /app/dist/bus-app/browser /app/dist-final; \
    else \
      cp -r /app/dist/bus-app /app/dist-final; \
    fi

FROM httpd:2.4-alpine

COPY httpd-spa.conf /usr/local/apache2/conf/extra/httpd-spa.conf
RUN echo "Include conf/extra/httpd-spa.conf" >> /usr/local/apache2/conf/httpd.conf

COPY --from=build /app/dist-final/ /usr/local/apache2/htdocs/

EXPOSE 80
