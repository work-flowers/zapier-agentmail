// Search: Find an inbox by email address or display name.

const perform = async (z, bundle) => {
  const response = await z.request({
    url: 'https://api.agentmail.to/v0/inboxes',
    params: { limit: 100 },
  });

  const query = (bundle.inputData.query || '').toLowerCase();
  const inboxes = response.data.inboxes || [];

  // Filter client-side since the API doesn't have a search parameter.
  const matches = inboxes.filter((inbox) => {
    const id = (inbox.inbox_id || '').toLowerCase();
    const name = (inbox.display_name || '').toLowerCase();
    return id.includes(query) || name.includes(query);
  });

  return matches;
};

module.exports = {
  key: 'find_inbox',
  noun: 'Inbox',
  display: {
    label: 'Find Inbox',
    description: 'Finds an inbox by email address or display name.',

  },
  operation: {
    perform,
    inputFields: [
      {
        key: 'query',
        label: 'Search Query',
        type: 'string',
        required: true,
        helpText:
          'Search by inbox email address or display name (partial match).',
      },
    ],
    sample: {
      inbox_id: 'agent@agentmail.to',
      pod_id: 'pod_default',
      display_name: 'Support Agent',
      created_at: '2025-01-15T10:00:00Z',
      updated_at: '2025-01-15T10:00:00Z',
    },
    outputFields: [
      { key: 'inbox_id', label: 'Inbox ID (Email Address)', type: 'string' },
      { key: 'pod_id', label: 'Pod ID', type: 'string' },
      { key: 'display_name', label: 'Display Name', type: 'string' },
      { key: 'created_at', label: 'Created At', type: 'datetime' },
    ],
  },
};
