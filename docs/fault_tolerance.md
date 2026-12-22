# Fault Tolerance, Circuit Breakers & Resilience

## Overview
SIGNPAL is engineered to remain operational under partial hardware or network outages.
The system will never crash or hang if an AI model, GPU, or external service fails.

## Resilience Architecture

### 1. Circuit Breaker (`circuit_breaker.py`)
Each core component (ASR, Translation, Motion) is wrapped in a 3-state Circuit Breaker:
- **CLOSED**: Normal operation. Failures are counted.
- **OPEN**: Trips when failure threshold (default: 3) is reached. Subsequent calls immediately execute fallback without waiting for timeouts.
- **HALF_OPEN**: After a recovery cooldown (default: 15s), canary calls are attempted. If successful, state resets to CLOSED; otherwise it returns to OPEN.

### 2. Exponential Backoff Retry Policy (`retry.py`)
- Attempt 1: ~100ms
- Attempt 2: ~250ms
- Attempt 3: ~500ms
- Maximum attempts: 3 (never retries indefinitely)
- Random jitter prevents thundering herd problem.

### 3. Graceful Fallback Hierarchy
1. **ASR Failure**:
   - Primary: Faster-Whisper
   - Fallback: Transparent Mock ASR with warning banner; microphone fallback to text input.
2. **Translation Failure**:
   - Primary: Neural Transformer / LLM
   - Fallback: ISL Rule-based TSOV engine
   - Ultimate fallback: Verbatim uppercase text/gloss display.
3. **Motion Generation Failure**:
   - Primary: Neural pose generator
   - Fallback: Seed dictionary keyframes
   - Unknown signs: Shows "Motion not available in dictionary"; NEVER generates fake random movements.
4. **Avatar WebGL Failure**:
   - Graceful banner displays: "Avatar unavailable" alongside live gloss text so the deaf user still receives communication.

## Developer Fault Simulation
Trigger fault scenarios dynamically via:
- UI: Click **"Fault Sim"** in the top navigation bar.
- API: `POST /api/debug/fault-inject`
- Reset: `POST /api/debug/reset-all-faults`
