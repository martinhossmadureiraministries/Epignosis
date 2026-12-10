/** Coordena o áudio humano com a voz sintetizada. Não inicia rede nem reprodução. */
let activeRecording: HTMLAudioElement | null = null;

export function registerRecording(audio: HTMLAudioElement): void {
  if (activeRecording && activeRecording !== audio) activeRecording.pause();
  activeRecording = audio;
}

export function unregisterRecording(audio: HTMLAudioElement): void {
  if (activeRecording === audio) activeRecording = null;
}

export function stopRecording(): void {
  const audio = activeRecording;
  activeRecording = null;
  if (audio) audio.pause();
}
