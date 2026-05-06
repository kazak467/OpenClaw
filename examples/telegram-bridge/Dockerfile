FROM node:24-slim

WORKDIR /usr/src/app

# copy package manifest first for better caching
COPY package.json package-lock.json* ./

# install dependencies
RUN npm install --production || npm install

# Install OpenClaw CLI globally so the container can run it.
# If openclaw requires native build steps, adjust this image accordingly.
RUN npm install -g openclaw || true

# copy app
COPY . .

ENV NODE_ENV=production

CMD ["node", "index.js"]
