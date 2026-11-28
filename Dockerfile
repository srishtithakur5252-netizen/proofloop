FROM node:24

WORKDIR /usr/app

COPY package.json ./
COPY server ./server

RUN npm --prefix server install --no-audit --no-fund && npm --prefix server run build
RUN curl -fsSL https://grft.dev/get/gg | sh && dpkg -i gg.deb && rm gg.deb

EXPOSE 80

CMD ["sh", "-c", "gg ./server/package.json --port 80 --projectKey \"${GRAFTCODE_PROJECT_KEY}\""]
