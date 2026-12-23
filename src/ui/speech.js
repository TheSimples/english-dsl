import { load } from '../storage';
export const voices = () => (window.speechSynthesis?.getVoices() || []).filter(v => v.lang.startsWith('en'));
export function speak(text, slow) {
  if (!window.speechSynthesis) return alert('Браузер не підтримує озвучення');
  const { voice, rate = 1 } = load('voice', {});
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  const v = voices().find(x => x.name === voice); if (v) u.voice = v;
  u.rate = slow ? 0.65 : Number(rate);
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}
