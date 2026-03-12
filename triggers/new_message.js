// REST Hook trigger — fires when a new message is received in an inbox.
// Subscribes to agentmail webhooks for real-time delivery.
// Falls back to polling for sample data during Zap setup.

const subscribeHook = async (z, bundle) => {
  const response = await z.request({
    url: 'https://api.agentmail.to/v0/webhooks',
    method: 'POST',
    body: {
      url: bundle.targetUrl,
      event_types: ['message-received'],
      inbox_id: bundle.inputData.inbox_id || undefined,
    },
  });
  return response.data;
};

const unsubscribeHook = async (z, bundle) => {
  const webhookId = bundle.subscribeData.webhook_id || bundle.subscribeData.id;
  await z.request({
    url: `https://api.agentmail.to/v0/webhooks/${webhookId}`,
    method: 'DELETE',
  });
  return {};
};

const parseHookPayload = (z, bundle) => {
  const payload = bundle.cleanedRequest;

  // The webhook payload should contain the message data.
  // Ensure it has an id field for deduplication.
  if (payload && !payload.id) {
    payload.id = payload.message_id || payload.thread_id || `${Date.now()}`;
  }

  return [payload];
};

// Polling fallback for loading sample data during Zap setup.
const performList = async (z, bundle) => {
  const inboxId = bundle.inputData.inbox_id;
  const response = await z.request({
    url: `https://api.agentmail.to/v0/inboxes/${encodeURIComponent(inboxId)}/messages`,
    params: { limit: 25 },
  });

  return (response.data.messages || []).map((msg) => ({
    id: msg.message_id,
    ...msg,
  }));
};

module.exports = {
  key: 'new_message',
  noun: 'Message',
  display: {
    label: 'New Message Received',
    description: 'Triggers when a new email message is received in an inbox.',
  },
  operation: {
    type: 'hook',
    performSubscribe: subscribeHook,
    performUnsubscribe: unsubscribeHook,
    perform: parseHookPayload,
    performList,
    inputFields: [
      {
        key: 'inbox_id',
        label: 'Inbox',
        type: 'string',
        required: true,
        dynamic: 'list_inboxes.id.label',
        helpText: 'Select the inbox to monitor for new messages.',
      },
    ],
    sample: {
      id: 'msg_abc123',
      message_id: 'msg_abc123',
      inbox_id: 'agent@agentmail.to',
      thread_id: 'thread_xyz789',
      from: 'sender@example.com',
      to: 'agent@agentmail.to',
      subject: 'Hello from a customer',
      preview: 'Hi, I have a question about...',
      text: 'Hi, I have a question about your product.',
      html: '<p>Hi, I have a question about your product.</p>',
      labels: 'inbox',
      timestamp: '2025-01-15T10:30:00Z',
      created_at: '2025-01-15T10:30:00Z',
    },
    outputFields: [
      { key: 'message_id', label: 'Message ID', type: 'string' },
      { key: 'inbox_id', label: 'Inbox ID', type: 'string' },
      { key: 'thread_id', label: 'Thread ID', type: 'string' },
      { key: 'from', label: 'From', type: 'string' },
      { key: 'to', label: 'To', type: 'string' },
      { key: 'cc', label: 'CC', type: 'string' },
      { key: 'subject', label: 'Subject', type: 'string' },
      { key: 'text', label: 'Body (Plain Text)', type: 'string' },
      { key: 'html', label: 'Body (HTML)', type: 'string' },
      { key: 'preview', label: 'Preview', type: 'string' },
      { key: 'labels', label: 'Labels', type: 'string' },
      { key: 'timestamp', label: 'Timestamp', type: 'datetime' },
    ],
  },
};
