#!/usr/bin/env python3
"""Generate the small eSpeak NG grc listening pilot. Requires espeakng-loader==0.2.4.

The loader and engine are build-time tools only, not bundled in the app. The
samples are exploratory: their phonology has not been validated as Erasmian.
"""
import ctypes
import json
import pathlib
import wave

import espeakng_loader

OUT = pathlib.Path(__file__).resolve().parents[1] / 'public' / 'voice-comparison'
SAMPLES = {
    'joao-1-1a': 'Ἐν ἀρχῇ ἦν ὁ λόγος',
    'outro': 'ἄλλος',
    'outro-diferente': 'ἕτερος',
    'servo': 'διάκονος',
}

lib = espeakng_loader.load_library()
if lib is None:
    raise RuntimeError('Não foi possível carregar eSpeak NG')
lib.espeak_Initialize.argtypes = [ctypes.c_int, ctypes.c_int, ctypes.c_char_p, ctypes.c_int]
lib.espeak_Initialize.restype = ctypes.c_int
lib.espeak_SetVoiceByName.argtypes = [ctypes.c_char_p]
lib.espeak_SetVoiceByName.restype = ctypes.c_int
lib.espeak_SetParameter.argtypes = [ctypes.c_int, ctypes.c_int, ctypes.c_int]
lib.espeak_SetParameter.restype = ctypes.c_int
CALLBACK = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.POINTER(ctypes.c_short), ctypes.c_int, ctypes.c_void_p)
lib.espeak_SetSynthCallback.argtypes = [CALLBACK]
lib.espeak_Synth.argtypes = [ctypes.c_void_p, ctypes.c_size_t, ctypes.c_uint, ctypes.c_int, ctypes.c_uint, ctypes.c_uint, ctypes.c_void_p, ctypes.c_void_p]
lib.espeak_Synth.restype = ctypes.c_int
lib.espeak_Terminate.restype = ctypes.c_int

# Synchronous retrieval: no sound device needed. Path is parent of espeak-ng-data.
rate = lib.espeak_Initialize(2, 0, str(pathlib.Path(espeakng_loader.get_data_path()).parent).encode(), 0)
if rate <= 0:
    raise RuntimeError('eSpeak NG indisponível')

chunks = []
@CALLBACK
def receive(wav, count, _events):
    if wav and count > 0:
        chunks.append(ctypes.string_at(wav, count * ctypes.sizeof(ctypes.c_short)))
    return 0

lib.espeak_SetSynthCallback(receive)
OUT.mkdir(parents=True, exist_ok=True)

def generate(name, text, voice, speed):
    if lib.espeak_SetVoiceByName(voice.encode('ascii')) != 0:
        raise RuntimeError(f'Voz indisponível: {voice}')
    if lib.espeak_SetParameter(1, speed, 0) != 0:  # words per minute
        raise RuntimeError(f'Velocidade inválida: {speed}')
    chunks.clear()
    encoded = text.encode('utf-8') + b'\0'
    result = lib.espeak_Synth(encoded, len(encoded), 0, 1, 0, 1, None, None)  # UTF-8
    if result != 0 or not chunks:
        raise RuntimeError(f'Falha ao sintetizar {name}: {result}')
    path = OUT / f'{name}.wav'
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), 'wb') as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(rate)
        f.writeframes(b''.join(chunks))
    print(name, voice, speed, rate, sum(map(len, chunks)))

for name, text in SAMPLES.items():
    generate(name, text, 'grc', 140)

manifest = json.loads((OUT.parents[1] / 'src/data/voiceComparisonRound2.json').read_text(encoding='utf-8'))
for sample in manifest['samples']:
    for variant in manifest['variants']:
        generate(f"ronda-2/{sample['id']}-{variant['id']}", sample['text'], variant['voice'], variant['speed'])
lib.espeak_Terminate()
