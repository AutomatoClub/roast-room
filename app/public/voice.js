import { encodeWav } from './audio-wav.js';

export function initVoice({ button, onTranscript }) {
  const dialog = document.createElement('dialog'); dialog.className = 'voice-dialog'; dialog.id = 'voiceDialog';
  dialog.innerHTML = `<h2>Say your idea.</h2><p class="field-note">Record up to three minutes. Review the transcript before adding it to your question.</p>
    <label>Spoken language<select id="voiceLanguage"><option value="auto">Detect automatically</option><option value="en">English</option><option value="he">Hebrew</option><option value="el">Greek</option><option value="ru">Russian</option><option value="es">Spanish</option><option value="fr">French</option><option value="de">German</option><option value="ar">Arabic</option></select></label>
    <p id="voiceStatus" role="status" aria-live="polite"></p><p id="voiceClock" class="voice-clock" hidden>0:00</p>
    <div class="ws-actions"><button type="button" class="convene" id="voiceStart">Start recording</button><button type="button" class="convene" id="voiceStop" hidden>Stop and transcribe</button><button type="button" class="ghost" id="voiceUpload">Use audio file</button><input type="file" id="voiceFile" accept="audio/*" aria-label="Audio file" hidden></div>
    <div id="voiceReview" hidden><label>Review your transcript<textarea id="voiceTranscript" rows="8" dir="auto"></textarea></label><p class="field-note">Check names, numbers and meaning. Speech recognition can make mistakes. Adding this text also suggests validators; you can change them.</p><button type="button" class="convene" id="voiceUse">Use transcript</button></div>
    <p id="voiceError" class="ws-error" role="alert"></p><button type="button" class="ghost" id="voiceCancel">Cancel</button>`;
  document.body.append(dialog);
  const $ = selector => dialog.querySelector(selector);
  let generation = 0, recording = null, controller = null, phase = 'idle', provider = 'local-whisper', audioURL = null;
  const message = text => { $('#voiceStatus').textContent = text; };
  function controls(next) {
    phase = next;
    $('#voiceStart').hidden = !['idle', 'review', 'error'].includes(next);
    $('#voiceStart').textContent = next === 'review' ? 'Record again' : 'Start recording';
    $('#voiceStop').hidden = next !== 'recording';
    $('#voiceUpload').hidden = ['requesting', 'recording', 'transcribing'].includes(next);
    $('#voiceReview').hidden = next !== 'review';
    $('#voiceLanguage').disabled = ['requesting', 'recording', 'transcribing'].includes(next);
    $('#voiceCancel').textContent = next === 'review' ? 'Discard transcript' : 'Cancel';
    $('#voiceClock').hidden = next !== 'recording';
  }
  async function release(item) {
    if (!item) return;
    clearInterval(item.timer); item.stream?.getTracks().forEach(t => t.stop());
    item.source?.disconnect(); item.worklet?.disconnect();
    if (item.context && item.context.state !== 'closed') await item.context.close().catch(() => {});
  }
  function cancel() {
    if(audioURL){URL.revokeObjectURL(audioURL);audioURL=null;}
    dialog.querySelector('#audioDownload')?.remove();
    generation++; controller?.abort(); controller = null;
    const item = recording; recording = null; void release(item);
    $('#voiceTranscript').value = ''; controls('idle');
  }
  function error(e) { controls('error'); $('#voiceError').textContent = e.message || 'Recording failed. Please try again.'; }
  button.onclick = async () => {
    cancel(); const token = generation; $('#voiceError').textContent = ''; message('Checking local transcription…');
    dialog.showModal(); $('#voiceStart').disabled = true; $('#voiceUpload').disabled = true;
    try {
      const response = await fetch('/api/voice');
      if (!response.ok) throw new Error('The voice feature needs the updated local server. Save your question before reloading after the update.');
      const status = await response.json(); if (token !== generation) return; provider=status.provider;
      $('#voiceStop').textContent=provider==='chat-handoff'?'Stop and review audio':'Stop and transcribe';
      const supported = Boolean(navigator.mediaDevices?.getUserMedia && window.AudioWorkletNode && window.AudioContext);
      $('#voiceStart').disabled = !status.ready || !supported;
      $('#voiceUpload').disabled = !status.ready || !window.AudioContext;
      message(supported ? status.message : 'This browser cannot record here. Open localhost in Chrome, or dictate into the question field with your desktop app.');
    } catch (e) { if (token === generation) { error(e); $('#voiceStart').disabled = true; } }
  };
  $('#voiceStart').onclick = async () => {
    cancel(); const token = generation; $('#voiceError').textContent = ''; controls('requesting'); message('Allow microphone access to record.');
    const item = { chunks: [], frames: 0 }; recording = item;
    try {
      item.stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true }, video: false });
      if (token !== generation) { await release(item); return; }
      item.context = new AudioContext(); await item.context.audioWorklet.addModule('/recorder-worklet.js');
      if (token !== generation) { await release(item); return; }
      item.worklet = new AudioWorkletNode(item.context, 'idea-recorder');
      item.worklet.port.onmessage = ({ data }) => {
        if (data.samples && item.frames < item.context.sampleRate * 180) { item.chunks.push(data.samples); item.frames += data.samples.length; }
        if (data.stopped) item.stopped?.();
      };
      item.source = item.context.createMediaStreamSource(item.stream);
      item.source.connect(item.worklet); item.worklet.connect(item.context.destination); // Processor emits silence; no speaker monitoring.
      await item.context.resume();
      if (token !== generation) { await release(item); return; }
      controls('recording'); message('Recording on this device.'); item.started = Date.now();
      const tick = () => {
        const seconds = Math.min(180, Math.floor((Date.now() - item.started) / 1000));
        $('#voiceClock').textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} / 3:00`;
        if (seconds >= 180) void stop();
      };
      item.timer = setInterval(tick, 250); tick();
      item.stream.getAudioTracks()[0].onended = () => { if (phase === 'recording') { cancel(); error(new Error('Microphone access ended. Please record again.')); } };
    } catch (e) {
      await release(item); if (token !== generation) return; recording = null;
      error(new Error(e.name === 'NotAllowedError' ? 'Microphone access was not allowed. Enable it for localhost, or type your question.' : e.message));
    }
  };
  async function stop() {
    if (phase !== 'recording' || !recording) return;
    const item = recording, token = generation; clearInterval(item.timer); controls('transcribing'); message('Microphone stopping…');
    await new Promise(resolve => { const timer = setTimeout(resolve, 500); item.stopped = () => { clearTimeout(timer); resolve(); }; item.worklet.port.postMessage('stop'); });
    await release(item); recording = null;
    if (token !== generation) return;
    try {
      const length = Math.min(item.frames, item.context.sampleRate * 180), samples = new Float32Array(length);
      let offset = 0; for (const chunk of item.chunks) { const take = chunk.subarray(0, length - offset); samples.set(take, offset); offset += take.length; }
      item.chunks = [];
      if (length < item.context.sampleRate) throw new Error('Speak for at least one second, then try again.');
      await transcribe(samples, item.context.sampleRate, token);
    } catch (e) { if (token === generation && e.name !== 'AbortError') error(e); }
    finally { if (token === generation) controller = null; }
  }
  async function transcribe(samples, rate, token) {
    if(provider==='chat-handoff'){
      if(token!==generation)return;
      if(audioURL)URL.revokeObjectURL(audioURL);
      audioURL=URL.createObjectURL(new Blob([encodeWav(samples,rate)],{type:'audio/wav'}));
      dialog.querySelector('#audioDownload')?.remove();
      const a=document.createElement('a');a.id='audioDownload';a.href=audioURL;a.download='validators-idea.wav';a.className='ghost';a.textContent='Download recorded idea';$('#voiceReview').prepend(a);
      $('#voiceTranscript').value='';controls('review');message('Microphone off. Download the audio and transcribe it in a supported app, then paste and review its transcript below. ChatGPT audio support depends on model and plan; desktop dictation is another option. The website has not uploaded this audio.');return;
    }
    controller = new AbortController(); controls('transcribing'); message('Transcribing locally… The microphone is off.');
    const response = await fetch('/api/transcribe?language=' + encodeURIComponent($('#voiceLanguage').value), { method: 'POST', headers: { 'content-type': 'audio/wav' }, body: encodeWav(samples, rate), signal: controller.signal });
    const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Transcription failed.');
    if (token !== generation) return;
    $('#voiceTranscript').value = data.text; controls('review'); message('Transcript ready. Audio is discarded after processing.');
    $('#voiceTranscript').focus();
  }
  $('#voiceUpload').onclick = () => $('#voiceFile').click();
  $('#voiceFile').onchange = async () => {
    const file = $('#voiceFile').files[0]; $('#voiceFile').value = ''; if (!file) return;
    cancel(); const token = generation; $('#voiceError').textContent = ''; controls('transcribing'); message('Reading audio on this device…');
    let context;
    try {
      if (file.size > 30 * 1024 * 1024) throw new Error('Choose an audio file smaller than 30 MB.');
      context = new AudioContext(); const audio = await context.decodeAudioData(await file.arrayBuffer());
      if (token !== generation) return;
      if (audio.duration < 1 || audio.duration > 180) throw new Error('Choose an audio file between one second and three minutes.');
      const mono = new Float32Array(audio.length);
      for (let channel = 0; channel < audio.numberOfChannels; channel++) { const data = audio.getChannelData(channel); for (let i = 0; i < mono.length; i++) mono[i] += data[i] / audio.numberOfChannels; }
      await transcribe(mono, audio.sampleRate, token);
    } catch (e) { if (token === generation && e.name !== 'AbortError') error(e); }
    finally { await context?.close().catch(() => {}); if (token === generation) controller = null; }
  };
  $('#voiceStop').onclick = stop;
  $('#voiceUse').onclick = async () => {
    $('#voiceError').textContent = ''; $('#voiceUse').disabled = true;
    try { await onTranscript($('#voiceTranscript').value.trim()); cancel(); dialog.close(); }
    catch (e) { $('#voiceError').textContent = e.message; }
    finally { $('#voiceUse').disabled = false; }
  };
  $('#voiceCancel').onclick = () => { cancel(); dialog.close(); };
  dialog.addEventListener('cancel', cancel);
  window.addEventListener('pagehide', cancel);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && ['requesting', 'recording'].includes(phase)) { cancel(); error(new Error('Recording stopped because the page was hidden. Record again when you return.')); }
  });
}
