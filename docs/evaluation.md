# Empirical Model Evaluation & The 90%+ Target

## Policy on Accuracy Claims
SIGNPAL never fabricates or hardcodes accuracy numbers. 
A claim of 90%+ accuracy is valid **only** when measured empirically on a standardized, signer-independent benchmark dataset.

## Measured Benchmarks
1. **ASR Evaluation**:
   - Word Error Rate (WER) against ground truth transcripts:
     $$\text{WER} = \frac{S + D + I}{N}$$
2. **Translation Evaluation**:
   - BLEU-1 and chrF against native ISL gloss annotations:
     $$\text{BLEU} = \text{BP} \cdot \exp\left(\sum w_n \ln p_n\right)$$
3. **Sign Recognition**:
   - Accuracy, Precision, Recall, Macro-F1, Top-1, and Top-5 accuracy.
4. **3D Motion Quality**:
   - Mean per-joint position error (MPJPE) and jerk smoothness metrics.
5. **System Telemetry**:
   - Measured with `time.perf_counter()` to record P50 and P95 latencies honestly.

## Running Evaluation
```powershell
python signpal.py evaluate --model-id mod_trans_rule_v1
```
