/**
 * Constructs an Audio data URI from base64 audio data and attempts immediate playback.
 * Gracefully handles browser autoplay restrictions without throwing.
 */
export function playAudioSafely(mimeType: string, base64: string): string {
  const audioSrc = `data:${mimeType || 'audio/webm'};base64,${base64}`;
  try {
    const audio = new Audio(audioSrc);
    audio.play().catch((err) => {
      console.warn('Audio auto-play note (user interaction may be needed):', err);
    });
  } catch (err) {
    console.warn('Failed to construct Audio object:', err);
  }
  return audioSrc;
}
