#!/usr/bin/env python3
"""Prepare two exploratory filters of round-2 B, without changing TTS.

Requires numpy==2.2.6 and scipy==1.15.3. Generate the round-2 samples first.
These are equalization tests, not a guarantee of denoising or pronunciation.
"""
import json
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = json.loads((ROOT / 'src/data/voiceComparisonRound2.json').read_text(encoding='utf-8'))
AUDIO = ROOT / 'public/voice-comparison'
OUTPUT = AUDIO / 'ronda-3'
OUTPUT.mkdir(parents=True, exist_ok=True)

for sample in MANIFEST['samples']:
    rate, pcm = wavfile.read(AUDIO / 'ronda-2' / f"{sample['id']}-lenta.wav")
    if rate != 22050 or pcm.dtype != np.int16 or pcm.ndim != 1:
        raise ValueError(f"WAV não suportado: {sample['id']}")
    original = pcm.astype(np.float64) / 32768.0
    # Remove sub-bass and gently attenuate the top end without deleting it:
    # zero-phase low-pass mixed back with unfiltered signal (same length).
    highpass = butter(2, 70, btype='highpass', fs=rate, output='sos')
    lowpass = butter(2, 4500, btype='lowpass', fs=rate, output='sos')
    clean = sosfiltfilt(highpass, original)
    softened = sosfiltfilt(lowpass, clean)
    target_rms = np.sqrt(np.mean(original ** 2))
    for name, mix in [('suave', 0.30), ('moderada', 0.55)]:
        result = (1 - mix) * clean + mix * softened
        rms = np.sqrt(np.mean(result ** 2))
        if rms == 0:
            raise ValueError(f"Amostra silenciosa: {sample['id']}")
        # Match overall RMS to the original, but never clip the output.
        gain = min(target_rms / rms, 0.99 / np.max(np.abs(result)))
        result = np.clip(np.rint(result * gain * 32767), -32768, 32767).astype(np.int16)
        wavfile.write(OUTPUT / f"{sample['id']}-{name}.wav", rate, result)
        print(sample['id'], name, f'rms_gain={gain:.4f}', f'peak={np.max(np.abs(result.astype(np.int32)))}')
