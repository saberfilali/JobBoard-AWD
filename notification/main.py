import os
from contextlib import asynccontextmanager
import py_eureka_client.eureka_client as eureka
from fastapi import FastAPI
import uvicorn

port = int(os.getenv("PORT", "8084"))
host = os.getenv("INSTANCE_HOST", "127.0.0.1")
root = f"http://{host}:{port}"

@asynccontextmanager
async def lifespan(app):
    await eureka.init_async(
        eureka_server=os.getenv("EUREKA_URL", "http://localhost:8761/eureka/"),
        app_name="NOTIFICATION", instance_host=host, instance_port=port,
        instance_id=f"notification:{host}:{port}", health_check_url=root + "/health",
        status_page_url=root + "/info", should_discover=False)
    try:
        yield
    finally:
        await eureka.stop_async()

app = FastAPI(lifespan=lifespan)

@app.get("/api/notifications/hello")
def hello():
    return {"message": "Hello Notification", "port": port}

@app.get("/health")
def health():
    return {"status": "UP"}

@app.get("/info")
def info():
    return {"name": "NOTIFICATION", "version": "1.0", "port": port}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=port)
