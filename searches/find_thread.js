// Search: Find a thread by subject within an inbox.

const perform = async (z, bundle) => {
  const inboxId = bundle.inputData.inbox_id;
  const response = await z.request({
    url: `https://api.agentmail.to/v0/inboxes/${encodeURIComponent(inboxId)}/threads`,
    params: { limit: 100 },
  });

  const query = (bundle.inputData.subject || '').toLowerCase();
  const threads = response.data.threads || [];

  // Filter client-side since the API doesn't have a subject search parameter.
  const matches = threads.filter((thread) => {
    const subject = (thread.subject || '').toLowerCase();
    return subject.includes(query);
  });

  return matches.map((thread) => ({
    id: thread.thread_id,
    ...thread,
  }));
};

module.exports = {
  key: 'find_thread',
  noun: 'Thread',
  display: {
    label: 'Find Thread',
    description: 'Finds an email thread by subject within an inbox.',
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
        helpText: 'The inbox to search in.',
      },
      {
        key: 'subject',
        label: 'Subject',
        type: 'string',
        required: true,
        helpText: 'Search for threads by subject (partial match).',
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
      message_count: 3,
      timestamp: '2025-01-15T10:30:00Z',
    },
    outputFields: [
      { key: 'thread_id', label: 'Thread ID', type: 'string' },
      { key: 'inbox_id', label: 'Inbox ID', type: 'string' },
      { key: 'subject', label: 'Subject', type: 'string' },
      { key: 'preview', label: 'Preview', type: 'string' },
      { key: 'senders', label: 'Senders', type: 'string' },
      { key: 'recipients', label: 'Recipients', type: 'string' },
      { key: 'message_count', label: 'Message Count', type: 'integer' },
      { key: 'timestamp', label: 'Timestamp', type: 'datetime' },
    ],
  },
};
