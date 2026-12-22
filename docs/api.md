# REST & WebSocket API Reference

## Interactive Documentation
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Primary Endpoints

### 1. Unified End-to-End Inference
```http
POST /api/inference
Content-Type: application/json

{
  "text": "I need some water",
  "audio_base64": null
}
```
**Response**:
```json
{
  "transcript": "I need some water",
  "isl_text": "I WATER NEED",
  "gloss": ["I", "WATER", "NEED"],
  "motions": [...],
  "confidence": 0.94,
  "latency_ms": 385.2,
  "latency_breakdown": {
    "asr_ms": 180.0,
    "translation_ms": 45.0,
    "motion_ms": 35.0,
    "rendering_ms": 25.0,
    "total_ms": 385.2
  },
  "model_version": "signpal-v1.0-research",
  "system_mode": "demo"
}
```

### 2. Speech Recognition (ASR)
```http
POST /api/transcribe
```

### 3. ISL Translation
```http
POST /api/translate
Content-Type: application/json

{
  "english_text": "I am going to college tomorrow."
}
```

### 4. System Health & Telemetry
```http
GET /health
GET /api/system/health
```

### 5. WebSockets
- `ws://localhost:8000/ws/live`: Live bidirectional audio chunk and animation stream.
- `ws://localhost:8000/ws/training/{job_id}`: Real-time epoch loss and training logs.
