FROM node

ENV LOG_LEVEL=info
ENV LOG_PATH=logs
ENV ERROR_LOG_FILE=error.log
ENV COMBINED_LOG_FILE=combined.log
ENV PORT=5000

ENV DB_TYPE=sqlite
ENV DB_HOST=
ENV DB_PORT=
ENV DB_USERNAME=
ENV DB_PASSWORD=
ENV DB_NAME=

WORKDIR /app

COPY . .

RUN npm install

CMD [ "/bin/bash", "-c", "npm run create-root && npm start" ]