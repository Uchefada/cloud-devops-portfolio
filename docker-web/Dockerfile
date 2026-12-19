FROM python:3.12-slim
WORKDIR /app
COPY server.py /app/server.py
COPY index.html style.css app.js /app/public/
VOLUME ["/data"]
EXPOSE 80
CMD ["python3", "/app/server.py"]
