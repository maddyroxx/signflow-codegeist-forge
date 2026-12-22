"""
Sign Language Landmark Classifier.
Takes normalized 3D landmark sequences (Pose + Hands + Face) and outputs sign classes.
"""
from typing import Optional

try:
    import torch
    import torch.nn as nn
    TORCH_AVAILABLE = True
except ImportError:
    TORCH_AVAILABLE = False
    nn = object


if TORCH_AVAILABLE:
    class SignClassifierModel(nn.Module):
        def __init__(
            self,
            input_dim: int = 225, # e.g. (33 pose + 21 lh + 21 rh) * 3 coords
            hidden_dim: int = 128,
            num_layers: int = 2,
            num_classes: int = 50,
            dropout: float = 0.2,
        ):
            super().__init__()
            self.lstm = nn.LSTM(
                input_size=input_dim,
                hidden_size=hidden_dim,
                num_layers=num_layers,
                batch_first=True,
                bidirectional=True,
                dropout=dropout if num_layers > 1 else 0.0,
            )
            self.fc = nn.Sequential(
                nn.Linear(hidden_dim * 2, hidden_dim),
                nn.ReLU(),
                nn.Dropout(dropout),
                nn.Linear(hidden_dim, num_classes),
            )

        def forward(self, x):
            # x shape: (batch_size, seq_len, input_dim)
            lstm_out, _ = self.lstm(x)
            # Pool over time (global average pooling)
            pooled = torch.mean(lstm_out, dim=1)
            logits = self.fc(pooled)
            return logits
else:
    class SignClassifierModel:
        def __init__(self, *args, **kwargs):
            pass
