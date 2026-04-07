const audioQueue = [];
let isSpeaking = false;

export const speakMessage = (message, priority = 'normal') => {
  if (!('speechSynthesis' in window)) return;

  audioQueue.push({ message, priority, timestamp: Date.now() });
  
  processQueue();
};

const processQueue = () => {
  if (isSpeaking || audioQueue.length === 0) return;

  isSpeaking = true;
  
  const audioData = audioQueue.shift();
  
  window.speechSynthesis.cancel();
  
  const utterance = new SpeechSynthesisUtterance(audioData.message);
  utterance.lang = 'es-ES';
  utterance.rate = 0.9;
  utterance.pitch = 1;
  
  utterance.onend = () => {
    isSpeaking = false;
    processQueue();
  };
  
  utterance.onerror = () => {
    isSpeaking = false;
    processQueue();
  };
  
  window.speechSynthesis.speak(utterance);
};

export const clearAudioQueue = () => {
  audioQueue.length = 0;
  window.speechSynthesis.cancel();
  isSpeaking = false;
};

export default {
  speakMessage,
  clearAudioQueue,
};
