const zapier = require('zapier-platform-core');
const App = require('../index');

const appTester = zapier.createAppTester(App);
zapier.tools.env.inject();

// Helpers ----------------------------------------------------------------

const bundle = (inputData = {}) => ({
  authData: { api_key: process.env.API_KEY },
  inputData,
  meta: {},
});

// Auth -------------------------------------------------------------------

describe('authentication', () => {
  it('should authenticate with a valid API key', async () => {
    const result = await appTester(App.authentication.test, bundle());
    expect(result).toBeDefined();
  });
});

// Triggers ---------------------------------------------------------------

describe('triggers', () => {
  let existingInboxId;

  beforeAll(async () => {
    const inboxes = await appTester(
      App.triggers.list_inboxes.operation.perform,
      bundle()
    );
    if (inboxes.length > 0) {
      existingInboxId = inboxes[0].inbox_id;
    }
  });

  describe('list_inboxes (dynamic dropdown)', () => {
    it('should return an array of inboxes', async () => {
      const results = await appTester(
        App.triggers.list_inboxes.operation.perform,
        bundle()
      );
      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
      expect(results[0]).toHaveProperty('inbox_id');
    });
  });

  describe('new_thread (polling)', () => {
    it('should return an array of threads', async () => {
      if (!existingInboxId) return;
      const results = await appTester(
        App.triggers.new_thread.operation.perform,
        bundle({ inbox_id: existingInboxId })
      );
      expect(Array.isArray(results)).toBe(true);
    });
  });

  describe('new_message (REST Hook — polling fallback)', () => {
    it('should return an array of messages via performList', async () => {
      if (!existingInboxId) return;
      const results = await appTester(
        App.triggers.new_message.operation.performList,
        bundle({ inbox_id: existingInboxId })
      );
      expect(Array.isArray(results)).toBe(true);
    });
  });
});

// Creates ----------------------------------------------------------------

describe('creates', () => {
  let existingInboxId;

  beforeAll(async () => {
    const inboxes = await appTester(
      App.triggers.list_inboxes.operation.perform,
      bundle()
    );
    if (inboxes.length > 0) {
      existingInboxId = inboxes[0].inbox_id;
    }
  });

  it('send_message should send an email', async () => {
    if (!existingInboxId) {
      console.log('No existing inbox — skipping send_message test.');
      return;
    }
    const result = await appTester(
      App.creates.send_message.operation.perform,
      bundle({
        inbox_id: existingInboxId,
        to: existingInboxId,
        subject: 'Zapier Integration Test',
        text: 'This is an automated test message.',
      })
    );
    expect(result).toBeDefined();
    expect(result.message_id || result.thread_id).toBeDefined();
  });
});

// Searches ---------------------------------------------------------------

describe('searches', () => {
  it('find_inbox should return results', async () => {
    const results = await appTester(
      App.searches.find_inbox.operation.perform,
      bundle({ query: 'agentmail' })
    );
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBeGreaterThan(0);
  });
});
