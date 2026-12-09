let audioContext;
let masterGain;
let musicTimer;
let musicStarted = false;
let noteIndex = 0;

const melody = [
  [261.63, 329.63, 392.00, 523.25],
  [293.66, 349.23, 440.00, 587.33],
  [246.94, 329.63, 392.00, 493.88],
  [261.63, 349.23, 440.00, 523.25],
  [220.00, 293.66, 369.99, 440.00],
  [246.94, 329.63, 392.00, 493.88],
  [196.00, 293.66, 392.00, 493.88],
  [261.63, 329.63, 392.00, 523.25]
];

function playNote(freq, duration = 3, volume = 0.08) {
  if (!audioContext || !masterGain) return;

  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();

  osc.type = "sine";
  osc.frequency.value = freq;

  gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
  gain.gain.linearRampToValueAtTime(
    volume,
    audioContext.currentTime + 0.4
  );
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    audioContext.currentTime + duration
  );

  osc.connect(gain);
  gain.connect(masterGain);

  osc.start();
  osc.stop(audioContext.currentTime + duration);
}

async function startBackgroundMusic() {
  if (musicStarted) return;

  try {
    if (!audioContext) {
      audioContext = new (
        window.AudioContext || window.webkitAudioContext
      )();

      masterGain = audioContext.createGain();
      masterGain.gain.value = 0;
      masterGain.connect(audioContext.destination);
    }

    await audioContext.resume();

    if (audioContext.state !== "running") return;

    musicStarted = true;

    masterGain.gain.setTargetAtTime(
      0.28,
      audioContext.currentTime,
      3
    );

    function playMelody() {
      if (!musicStarted) return;

      const chord = melody[noteIndex % melody.length];

      chord.forEach((freq, index) => {
        setTimeout(() => {
          if (musicStarted) {
            playNote(freq, 3.5, 0.045);
          }
        }, index * 250);
      });

      setTimeout(() => {
        if (musicStarted) {
          playNote(chord[3] * 2, 3, 0.025);
        }
      }, 800);

      noteIndex++;
    }

    playMelody();
    musicTimer = setInterval(playMelody, 3800);

  } catch (error) {
    console.log("Audio playback is waiting for user interaction.");
  }
}

// ลองเล่นทันทีเมื่อเข้าเว็บไซต์
window.addEventListener("load", startBackgroundMusic);

// หากเบราว์เซอร์บล็อกเสียง ให้เริ่มหลังคลิกหรือแตะครั้งแรก
document.addEventListener("pointerdown", startBackgroundMusic);
document.addEventListener("keydown", startBackgroundMusic);