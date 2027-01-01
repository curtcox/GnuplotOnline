/* Plotting runs with an opaque origin, separate from the editor's storage and service worker. */
(() => {
const GnuplotSandbox = {
  factory({ loadSDK = () => import('../vendor/fragment-kit-v0.12.1/vendor/hashbin-sdk-v0.4.0.mjs'),
    base = new URL('src/', location.href).href,
    fetchSource = url => fetch(url).then(response => {
      if (!response.ok) throw new Error('Could not load the plotting sandbox. Reload and try again.');
      return response.text();
    }) } = {}) {
    return () => {
      // The client needs a worker immediately; queue runs while the pinned SDK loads.
      const worker = { onmessage: null, onerror: null, queue: [], sandbox: null, closed: false,
        postMessage(data) { if (this.closed) return; if (this.sandbox) this.sandbox.postMessage(data); else this.queue.push(data); },
        terminate() { this.closed = true; this.queue.length = 0; this.sandbox?.terminate(); } };
      Promise.resolve().then(loadSDK).then(sdk => {
        if (worker.closed) return;
        const source = Promise.all(['data-files.js', 'gnuplot-core.js', 'gnuplot-worker.js'].map(file => fetchSource(new URL(file, base).href)))
          .then(parts => parts.join('\n;\n'));
        // The SDK awaits source after its frame loads; handle an earlier fetch rejection too.
        source.catch(() => {});
        const sandbox = worker.sandbox = sdk.createSandbox({ source, origin: 'opaque', base,
          proxy: [new URL('../vendor/gnuplot/', base).href] });
        sandbox.onmessage = event => { if (!worker.closed) worker.onmessage?.(event); };
        sandbox.onerror = event => { if (!worker.closed) worker.onerror?.(event); };
        for (const data of worker.queue.splice(0)) sandbox.postMessage(data);
      }).catch(error => {
        if (!worker.closed) worker.onerror?.({ message: error.message || 'Could not start the plotting sandbox.', preventDefault() {} });
      });
      return worker;
    };
  }
};
if (typeof module !== 'undefined') module.exports = GnuplotSandbox;
else globalThis.GnuplotSandbox = GnuplotSandbox;
})();
