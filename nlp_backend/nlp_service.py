from fastapi import FastAPI, WebSocket
from typing import Dict, List, Optional
import json

app = FastAPI()

@app.get("/")
async def root():
    return {"message": "NLP Service is running"}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_text()
            # Parse the received data
            try:
                text_data = json.loads(data)
                # Process the text data here
                # For now, just echo back the received data
                response = {
                    "status": "success",
                    "data": text_data,
                    "message": "Text received successfully"
                }
            except json.JSONDecodeError:
                response = {
                    "status": "error",
                    "message": "Invalid JSON data"
                }

            await websocket.send_json(response)
    except Exception as e:
        print(f"WebSocket error: {str(e)}")
    finally:
        await websocket.close()
