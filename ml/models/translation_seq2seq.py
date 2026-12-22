"""
English to ISL Gloss Sequence-to-Sequence Transformer Model.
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
    class TranslationSeq2SeqModel(nn.Module):
        def __init__(
            self,
            src_vocab_size: int = 2000,
            tgt_vocab_size: int = 1000,
            d_model: int = 128,
            nhead: int = 4,
            num_encoder_layers: int = 2,
            num_decoder_layers: int = 2,
            dim_feedforward: int = 256,
            dropout: float = 0.1,
        ):
            super().__init__()
            self.d_model = d_model
            self.src_embedding = nn.Embedding(src_vocab_size, d_model)
            self.tgt_embedding = nn.Embedding(tgt_vocab_size, d_model)
            self.transformer = nn.Transformer(
                d_model=d_model,
                nhead=nhead,
                num_encoder_layers=num_encoder_layers,
                num_decoder_layers=num_decoder_layers,
                dim_feedforward=dim_feedforward,
                dropout=dropout,
                batch_first=True,
            )
            self.fc_out = nn.Linear(d_model, tgt_vocab_size)

        def forward(self, src, tgt):
            src_emb = self.src_embedding(src) * (self.d_model ** 0.5)
            tgt_emb = self.tgt_embedding(tgt) * (self.d_model ** 0.5)
            out = self.transformer(src_emb, tgt_emb)
            return self.fc_out(out)
else:
    class TranslationSeq2SeqModel:
        def __init__(self, *args, **kwargs):
            pass
