// Action: Forward an existing email message to new recipients.

const perform = async (z, bundle) => {
  const { inbox_id, message_id } = bundle.inputData;

  const body = {
    to: bundle.inputData.to.split(',').map((e) => e.trim()),
  };

  if (bundle.inputData.cc) {
    body.cc = bundle.inputData.cc.split(',').map((e) => e.trim());
  }
  if (bundle.inputData.bcc) {
    body.bcc = bundle.inputData.bcc.split(',').map((e) => e.trim());
  }
  if (bundle.inputData.text) {
    body.text = bundle.inputData.text;
  }
  if (bundle.inputData.html) {
    body.html = bundle.inputData.html;
  }

  const response = await z.request({
    url: `https://api.agentmail.to/v0/inboxes/${encodeURIComponent(inbox_id)}/messages/${encodeURIComponent(message_id)}/forward`,
    method: 'POST',
    body,
  });

  return response.data;
};

module.exports = {
  key: 'forward_message',
  noun: 'Forward',
  display: {
    label: 'Forward Email',
    description: 'Forwards an existing email message to new recipients.',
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
        helpText: 'The inbox containing the message to forward.',
      },
      {
        key: 'message_id',
        label: 'Message ID',
        type: 'string',
        required: true,
        helpText: 'The ID of the message to forward.',
      },
      {
        key: 'to',
        label: 'Forward To',
        type: 'string',
        required: true,
        helpText: 'Recipient email address(es), comma-separated.',
      },
      {
        key: 'cc',
        label: 'CC',
        type: 'string',
        required: false,
      },
      {
        key: 'bcc',
        label: 'BCC',
        type: 'string',
        required: false,
      },
      {
        key: 'text',
        label: 'Additional Text',
        type: 'text',
        required: false,
        helpText: 'Optional text to prepend to the forwarded message.',
      },
      {
        key: 'html',
        label: 'Additional HTML',
        type: 'text',
        required: false,
        helpText: 'Optional HTML to prepend to the forwarded message.',
      },
    ],
    sample: {
      message_id: 'msg_fwd789',
      inbox_id: 'agent@agentmail.to',
      thread_id: 'thread_fwd123',
      from: 'agent@agentmail.to',
      to: 'colleague@example.com',
      subject: 'Fwd: Hello from a customer',
      timestamp: '2025-01-15T12:00:00Z',
    },
    outputFields: [
      { key: 'message_id', label: 'Message ID', type: 'string' },
      { key: 'inbox_id', label: 'Inbox ID', type: 'string' },
      { key: 'thread_id', label: 'Thread ID', type: 'string' },
      { key: 'from', label: 'From', type: 'string' },
      { key: 'to', label: 'To', type: 'string' },
      { key: 'subject', label: 'Subject', type: 'string' },
      { key: 'timestamp', label: 'Timestamp', type: 'datetime' },
    ],
  },
};
