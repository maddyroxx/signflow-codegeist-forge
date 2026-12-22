# SIGNPAL System Architecture

## Overview
SIGNPAL is an AI-powered accessibility platform engineered to convert spoken English into Indian Sign Language (ISL) and render the translated gesture sequence through a real-time 3D digital avatar.

```
[Audio In] ──► [Faster-Whisper / Mock ASR]
                      │
                 (English Text)
                      ▼
        [ISL Translation Linguistic Engine]
                      │
           (ISL Gloss Sequence: TSOV)
                      ▼
         [Sign Motion / Neural Generator]
                      │
         (Keyframes + Facial Morph Targets)
                      ▼
               [Motion Blender]
                      │
           (Hermite-Smoothed Joint Angles)
                      ▼
           [3D Avatar Canvas (Three.js)]
```

## Modular Layers
1. **Frontend Presentation**:
   - Built with React 19, TypeScript, and Tailwind CSS.
   - Three.js procedural humanoid avatar rig animating bone kinematics for arms, elbows, wrists, 5-finger flexions, head orientation, and facial expressions.
   - Live Speech Recording with Web Audio API and WebSocket streaming chunks.

2. **API Gateway & Core (FastAPI)**:
   - Request ID middleware and time.perf_counter latency tracking.
   - Circuit breakers for ASR, Translation, and Motion services.
   - Dual-compatibility SQLAlchemy async ORM (SQLite / PostgreSQL).
   - Thread-safe in-memory cache with Redis fallback.

3. **ISL Linguistic Engine (`isl_grammar.py`)**:
   - Converts English SVO into authentic ISL TSOV (Time-Subject-Object-Verb).
   - Detects WH-questions and moves interrogatives to sentence final position with furrowed eyebrows non-manual features.
   - Places negations after the verb.
   - Drops non-informative copulas and articles (is, am, are, to, the).

4. **Fault Tolerance Layer**:
   - Circuit Breakers: CLOSED, OPEN, HALF_OPEN states.
   - Exponential backoff retry with random jitter.
   - Multi-tier graceful degradation (Trained Model ➔ Small Model ➔ Dictionary Retrieval ➔ Text/Gloss Display).
