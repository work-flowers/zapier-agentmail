// Polling trigger — fires when a new thread appears in an inbox.

const perform = async (z, bundle) => {
  const inboxId = bundle.inputData.inbox_id;
  const response = await z.request({
    url: `https://api.agentmail.to/v0/inboxes/${encodeURIComponent(inboxId)}/threads`,
    params: { limit: 25 },
  });

  return (response.data.threads || []).map((thread) => ({
    id: thread.thread_id,
    ...thread,
  }));
};

module.exports = {
  key: 'new_thread',
  noun: 'Thread',
  display: {
    label: 'New Thread',
    description: 'Triggers when a new email thread is created in an inbox.',
  },
  operation: {
    perform,
    inputFields: [
      {
        key: 'inbox_id',
        label: 'Inbox',
        type: 'string',
        required: true,
        dynamic: 'list_inboxes.id.label',
        helpText: 'Select the inbox to monitor for new threads.',
      },
    ],
    sample: {
      id: 'thread_xyz789',
      thread_id: 'thread_xyz789',
      inbox_id: 'agent@agentmail.to',
      subject: 'Hello from a customer',
      preview: 'Hi, I have a question about...',
      senders: 'sender@example.com',
      recipients: 'agent@agentmail.to',
      labels: 'inbox',
      message_count: 1,
      timestamp: '2025-01-15T10:30:00Z',
      created_at: '2025-01-15T10:30:00Z',
    },
    outputFields: [
      { key: 'thread_id', label: 'Thread ID', type: 'string' },
      { key: 'inbox_id', label: 'Inbox ID', type: 'string' },
      { key: 'subject', label: 'Subject', type: 'string' },
      { key: 'preview', label: 'Preview', type: 'string' },
      { key: 'senders', label: 'Senders', type: 'string' },
      { key: 'recipients', label: 'Recipients', type: 'string' },
      { key: 'labels', label: 'Labels', type: 'string' },
      { key: 'message_count', label: 'Message Count', type: 'integer' },
      { key: 'timestamp', label: 'Timestamp', type: 'datetime' },
    ],
  },
};
