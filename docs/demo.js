const config = fetch(new URL('data/demo.json', document.baseURI), { signal: AbortSignal.timeout(5000) })
  .then(response => response.ok ? response.json() : {})
  .catch(() => ({}));

for (const host of document.querySelectorAll('[data-demo]')) {
  host.innerHTML = `
    <p>Send a sample request and inspect its status, latency, and request-specific log.</p>
    <form class="tool-controls">
      <label>Scenario <select name="scenario"><option value="success">Successful request</option><option value="slow">Slow request</option><option value="failure">Synthetic error</option></select></label>
      <button type="submit">Generate request</button>
    </form>
    <p role="status"></p>
    <pre tabindex="0">Choose a scenario to begin.</pre>`;
  const form = host.querySelector('form');
  const status = host.querySelector('[role="status"]');
  const output = host.querySelector('pre');
  const submit = form.querySelector('button');
  let sampled = false;

  function sample(scenario) {
    return {
      mode: 'sample', scenario, requestId: 'sample-' + scenario,
      status: { success: 200, slow: 200, failure: 503 }[scenario],
      durationMs: { success: 18, slow: 152, failure: 10 }[scenario],
      log: 'Illustrative request output. A live TracerNest service was unavailable.'
    };
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const scenario = form.elements.scenario.value;
    submit.disabled = true;
    status.textContent = 'Running request…';
    try {
      const { origin } = await config;
      if (sampled && !origin) throw new Error('No live service');
      const endpoint = origin
        ? new URL('/api/v1/demo', origin)
        : new URL('api/v1/demo', document.baseURI);
      endpoint.searchParams.set('scenario', scenario);
      const response = await fetch(endpoint, { credentials: 'omit', signal: AbortSignal.timeout(4500) });
      if (response.status === 429) {
        status.textContent = 'The demo is at its request limit. Try again in a minute.';
        return;
      }
      const trace = await response.json();
      if (trace.mode !== 'tracernest') throw new Error('Missing live trace');
      output.textContent = JSON.stringify(trace, null, 2);
      status.textContent = `Live TracerNest · HTTP ${trace.status} · ${trace.durationMs}ms`;
    } catch {
      sampled = true;
      output.textContent = JSON.stringify(sample(scenario), null, 2);
      status.textContent = 'Sample trace · live service unavailable';
    } finally {
      submit.disabled = false;
    }
  });
}
