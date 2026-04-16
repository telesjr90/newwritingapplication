import sys
import json
from typing import Dict, Any
from fastapi import FastAPI
from contextlib import asynccontextmanager
from pydantic import BaseModel

class WorkerRequest(BaseModel):
    endpoint: str
    data: Dict[str, Any]

class WorkerResponse(BaseModel):
    success: bool
    data: Dict[str, Any]
    error: str = None

app = FastAPI()

@asynccontextmanager
async def handle_worker_request():
    try:
        request_line = sys.stdin.readline()
        if not request_line:
            return None

        request_data = json.loads(request_line)
        worker_request = WorkerRequest(**request_data)

        # Route the request to the appropriate endpoint
        response = await app.router.handle(worker_request.endpoint, worker_request.data)

        # Send response back to worker
        sys.stdout.write(json.dumps({
            'success': True,
            'data': response
        }) + '\n')
        sys.stdout.flush()

    except Exception as e:
        sys.stdout.write(json.dumps({
            'success': False,
            'error': str(e)
        }) + '\n')
        sys.stdout.flush()

async def start_worker():
    while True:
        async with handle_worker_request() as request:
            if request is None:
                break
