# Machine Learning Pipeline & ISL Models

## 1. Speech Recognition (ASR)
- **Adapter**: `SpeechRecognitionService` supporting `Faster-Whisper` (tiny, base, small, medium) and transparent mock fallback.
- **Privacy Policy**: User audio is processed in memory and discarded immediately; never stored persistently unless explicit recording consent is enabled.

## 2. English to ISL Translation
- **Interface**: `TranslationProvider`
  - `RuleBasedTranslationProvider`: Authentic ISL grammar transformations (TSOV, WH-final, Neg-final).
  - `LLMTranslationProvider`: Pluggable few-shot prompt adapter for external LLMs.
  - `TransformerTranslationProvider`: Seq2Seq encoder-decoder architecture (`ml/models/translation_seq2seq.py`).

## 3. Sign Recognition & Landmark Classification
- **Model**: `SignClassifierModel` (`ml/models/sign_classifier.py`)
- **Input**: Normalized landmark sequences (Pose + Left Hand + Right Hand + Face).
- **Architecture**: Bidirectional LSTM with dropout and linear classification head.

## 4. Gloss to 3D Motion Generation
- **Interface**: `MotionGenerator`
  - `DictionaryMotionGenerator`: Seed dictionary retrieval with procedural keyframes.
  - `NeuralMotionGeneratorModel`: GRU temporal decoder with pose projection head.
- **Blending**: `MotionBlender` smooths consecutive keyframes with Hermite cubic interpolation to eliminate snapping.
