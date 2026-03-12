// Hidden trigger used to power dynamic dropdown fields for inbox selection.
const perform = async (z, bundle) => {
  const params = { limit: 100 };
  if (bundle.meta.page) {
    const cursor = await z.cursor.get();
    if (cursor) {
      params.page_token = cursor;
    }
  }

  const response = await z.request({
    url: 'https://api.agentmail.to/v0/inboxes',
    params,
  });

  if (response.data.next_page_token) {
    await z.cursor.set(response.data.next_page_token);
  }

  return (response.data.inboxes || []).map((inbox) => ({
    id: inbox.inbox_id,
    inbox_id: inbox.inbox_id,
    display_name: inbox.display_name || inbox.inbox_id,
    // Zapier uses label for the dropdown display text
    label: inbox.display_name
      ? `${inbox.display_name} (${inbox.inbox_id})`
      : inbox.inbox_id,
  }));
};

module.exports = {
  key: 'list_inboxes',
  noun: 'Inbox',
  display: {
    label: 'List Inboxes',
    description: 'Lists inboxes for dynamic dropdowns.',
    hidden: true,
  },
  operation: {
    perform,
    canPaginate: true,
    sample: {
      id: 'agent@agentmail.to',
      inbox_id: 'agent@agentmail.to',
      display_name: 'My Agent',
      label: 'My Agent (agent@agentmail.to)',
    },
  },
};
