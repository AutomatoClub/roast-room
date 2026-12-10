class IdeaRecorder extends AudioWorkletProcessor {
  constructor() {
    super(); this.buffer = new Float32Array(4096); this.used = 0; this.stopped = false;
    this.port.onmessage = event => {
      if (event.data === 'stop') {
        if (this.used) this.port.postMessage({ samples: this.buffer.slice(0, this.used) });
        this.stopped = true; this.port.postMessage({ stopped: true });
      }
    };
  }
  process(inputs) {
    if (this.stopped) return false;
    const input = inputs[0]?.[0];
    if (input) for (const sample of input) {
      this.buffer[this.used++] = sample;
      if (this.used === this.buffer.length) { this.port.postMessage({ samples: this.buffer }); this.buffer = new Float32Array(4096); this.used = 0; }
    }
    return true;
  }
}
registerProcessor('idea-recorder', IdeaRecorder);
