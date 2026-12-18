const consoleForm = document.querySelector('#api-console');
const status = document.querySelector('#api-status');
const output = document.querySelector('#api-response');
const choices = new Set([...consoleForm.elements.endpoint.options].map(option => option.value));
let currentRequest;

consoleForm.addEventListener('submit', async event => {
  event.preventDefault();
  const resource = consoleForm.elements.endpoint.value;
  if (!choices.has(resource)) return;
  currentRequest?.abort();
  const request = new AbortController();
  currentRequest = request;
  const endpoint = new URL('api/v1/' + resource, document.baseURI);
  status.textContent = 'Sending request…';
  output.textContent = 'Waiting for a response.';
  try {
    const response = await fetch(endpoint, { signal: AbortSignal.any([request.signal, AbortSignal.timeout(8000)]) });
    const body = await response.json();
    if (currentRequest === request) {
      status.textContent = `GET ${endpoint.pathname} · HTTP ${response.status}`;
      output.textContent = JSON.stringify(body, null, 2);
    }
  } catch {
    if (currentRequest === request) {
      status.textContent = 'The endpoint could not be read.';
      output.textContent = 'Try again in a moment.';
    }
  }
});
