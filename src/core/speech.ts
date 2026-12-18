export type SpeechSpeakResult =
  | { readonly ok: true; readonly lang: string }
  | { readonly ok: false; readonly reason: 'unsupported' | 'failed'; readonly message: string };

export function detectSpeechLang(text: string, hint?: 'en' | 'zh' | 'ja' | 'multi'): string {
  if (hint === 'ja' || /[\u3040-\u30ff]/u.test(text)) {
    return 'ja-JP';
  }
  if (hint === 'zh' || /[\u4e00-\u9fff]/u.test(text)) {
    return 'zh-CN';
  }
  return 'en-US';
}

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.speechSynthesis !== 'undefined' &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function speakHeadword(
  text: string,
  hint?: 'en' | 'zh' | 'ja' | 'multi',
  accent?: 'us' | 'uk',
): SpeechSpeakResult {
  const cleaned = text.trim();
  if (!cleaned) {
    return {
      ok: false,
      reason: 'failed',
      message: 'Nothing to pronounce.',
    };
  }

  if (!isSpeechSynthesisSupported()) {
    return {
      ok: false,
      reason: 'unsupported',
      message: 'Web Speech synthesis is unavailable in this browser; refer to the IPA transcription.',
    };
  }

  try {
    const lang = accent === 'uk' ? 'en-GB' : detectSpeechLang(cleaned, hint);
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(cleaned);
    utterance.lang = lang;
    utterance.rate = 0.94;
    window.speechSynthesis.speak(utterance);
    return { ok: true, lang };
  } catch {
    return {
      ok: false,
      reason: 'failed',
      message: 'Audio playback could not start; refer to the IPA transcription.',
    };
  }
}
