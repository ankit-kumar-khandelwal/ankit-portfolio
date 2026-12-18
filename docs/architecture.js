const designs = {
  'multi-tenant': {
    title: 'Multi-tenant platform',
    summary: 'Route each institution to its own data boundary.',
    steps: [
      ['Tenant client', 'Send a request with a session tied to a known institution.'],
      ['Identity and tenancy', 'Resolve tenant membership from the authenticated identity and validate the requested action.'],
      ['Connection routing', 'Select the database associated with the authorized tenant from a controlled registry.'],
      ['Tenant database', 'Store scheduling and fee records in the institution’s data boundary.'],
      ['Operations', 'Track availability, migrations, and backups for each tenant independently.']
    ]
  },
  payments: {
    title: 'Payment gateway workflow',
    summary: 'Follow a payment from booking through reconciliation.',
    steps: [
      ['Booking API', 'Create a payment attempt associated with a booking and its agreed amount.'],
      ['Provider or till', 'Open a hosted payment link or record a cash or point-of-sale workflow.'],
      ['Event verification', 'Validate provider messages and match their reference to the payment attempt.'],
      ['State transition', 'Apply the allowed transition and record event identity in the same transaction.'],
      ['Reconciliation', 'Compare provider settlement and internal records, then surface discrepancies.']
    ]
  },
  authorization: {
    title: 'Authentication and authorization',
    summary: 'Trace identity verification and resource-level permissions.',
    steps: [
      ['Login', 'Verify credentials and apply the required additional authentication factor.'],
      ['Session verification', 'Validate token integrity, expiry, audience, and session policy.'],
      ['Role and scope', 'Resolve assigned permissions and the organization or resource scope.'],
      ['Policy check', 'Evaluate the requested action and resource together before opening the data path.'],
      ['Audit trail', 'Record a minimal authorization decision and request identifier.']
    ]
  },
  notifications: {
    title: 'Notification delivery',
    summary: 'Deliver domain events through a queue and push gateway.',
    steps: [
      ['Domain event', 'Produce a notification event when a relevant state change commits.'],
      ['Outbox and queue', 'Keep pending delivery durable across restarts and retry transient failures.'],
      ['Delivery worker', 'Resolve recipients, schedule, and channel preferences before dispatch.'],
      ['Push gateway', 'Send the approved message to registered devices.'],
      ['Inbox', 'Maintain read and unread state independently of push delivery status.']
    ]
  },
  migration: {
    title: 'Legacy data migration',
    summary: 'Move source records through staging, validation, and load.',
    steps: [
      ['Legacy export', 'Collect a versioned source snapshot and record its extraction boundary.'],
      ['Staging', 'Parse records into staging and retain source identifiers for reconciliation.'],
      ['Transformation', 'Map types and relationships while quarantining rows that fail validation.'],
      ['Relational load', 'Write checkpointed batches using stable identifiers so failed batches can be retried.'],
      ['Verification', 'Compare row counts, referential integrity, and samples before redirecting consumers.']
    ]
  },
  observability: {
    title: 'TracerNest observability',
    summary: 'Follow telemetry from instrumentation to the dashboard.',
    steps: [
      ['Instrumented service', 'Capture request lifecycle events and application logs in the running process.'],
      ['Collector', 'Normalize events, attach trace context, and apply redaction and retention rules.'],
      ['Bounded buffer', 'Hold recent events for the dashboard while controlling in-memory retention.'],
      ['Durable store', 'Persist retained events to encrypted storage where configured.'],
      ['Embedded dashboard', 'Expose logs, traces, and diagnostics to authorized operators on the application server.']
    ]
  }
};

const explorer = document.querySelector('[data-architecture]');
if (explorer) {
  const entries = Object.entries(designs);
  explorer.innerHTML = `
      <nav class="architecture-library" aria-label="Architecture designs">
        <h2>Architecture library</h2>
        ${entries.map(([key, design]) => `
          <a class="architecture-choice" href="#${key}">
            <strong>${design.title}</strong>
            <span>${design.summary}</span>
            <span class="architecture-chevron" aria-hidden="true">›</span>
          </a>`).join('')}
      </nav>
      <article class="engineering-card architecture-workspace">
        <header class="card-header">
          <h2 tabindex="-1"></h2>
          <p></p>
        </header>
        <div class="architecture-flow">
          <ol class="flow" aria-label="Architecture components"></ol>
          <div class="architecture-detail" role="status"><strong></strong><p></p></div>
        </div>
      </article>`;

  const choices = [...explorer.querySelectorAll('.architecture-choice')];
  const title = explorer.querySelector('.architecture-workspace h2');
  const summary = explorer.querySelector('.architecture-workspace header p');
  const flow = explorer.querySelector('.flow');
  const componentName = explorer.querySelector('.architecture-detail strong');
  const componentDetail = explorer.querySelector('.architecture-detail p');

  function describe(name, detail) {
    componentName.textContent = name;
    componentDetail.textContent = detail;
  }

  function render(key) {
    const design = designs[key];
    const { steps } = design;
    title.textContent = design.title;
    summary.textContent = design.summary;
    for (const choice of choices) {
      if (choice.hash === '#' + key) choice.setAttribute('aria-current', 'true');
      else choice.removeAttribute('aria-current');
    }
    flow.replaceChildren(...steps.map(([name, detail], position) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      const number = document.createElement('span');
      number.className = 'flow-number';
      number.setAttribute('aria-hidden', 'true');
      number.textContent = String(position + 1);
      button.append(number, name);
      button.setAttribute('aria-pressed', String(position === 0));
      button.addEventListener('click', () => {
        flow.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-pressed', 'true');
        describe(name, detail);
      });
      item.append(button);
      return item;
    }));
    describe(...steps[0]);
  }

  function readHash() {
    const key = location.hash.slice(1);
    render(Object.hasOwn(designs, key) ? key : entries[0][0]);
  }

  for (const choice of choices) {
    choice.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== choice.hash) history.pushState(null, '', choice.hash);
      render(choice.hash.slice(1));
      title.focus();
    });
  }
  readHash();
  window.addEventListener('hashchange', readHash);
}
