FROM node:22-bookworm-slim

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY . .

# โฟลเดอร์เก็บไฟล์ฐานข้อมูล SQLite (mount เป็น volume ใน docker-compose)
RUN mkdir -p /app/data

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "server/index.js"]
