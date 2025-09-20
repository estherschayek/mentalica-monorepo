FROM node:20
WORKDIR /app

# מעתיקים רק את קבצי החבילות (אם lockfile קיים - מצוין; אם לא - ניפול ל-install)
COPY package.json ./

ENV NODE_ENV=production

RUN npm install --omit=dev --legacy-peer-deps --no-audit --no-fund


# שאר הקוד
COPY . .

EXPOSE 3011
CMD ["npm", "run", "start"]
