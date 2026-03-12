// Action: Reply to an existing email message.

const perform = async (z, bundle) => {
  const { inbox_id, message_id } = bundle.inputData;

  const body = {};
  if (bundle.inputData.text) {
    body.text = bundle.inputData.text;
  }
  if (bundle.inputData.html) {
    body.html = bundle.inputData.html;
  }
  if (bundle.inputData.cc) {
    body.cc = bundle.inputData.cc.split(',').map((e) => e.trim());
  }
  if (bundle.inputData.bcc) {
    body.bcc = bundle.inputData.bcc.split(',').map((e) => e.trim());
  }

  const response = await z.request({
    url: `https://api.agentmail.to/v0/inboxes/${encodeURIComponent(inbox_id)}/messages/${encodeURIComponent(message_id)}/reply`,
    method: 'POST',
    body,
  });

  return response.data;
};

module.exports = {
  key: 'reply_to_message',
  noun: 'Reply',
  display: {
    label: 'Reply to Email',
    description: 'Replies to an existing email message.',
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
        helpText: 'The inbox containing the message to reply to.',
      },
      {
        key: 'message_id',
        label: 'Message ID',
        type: 'string',
        required: true,
        helpText: 'The ID of the message to reply to.',
      },
      {
        key: 'text',
        label: 'Reply Body (Plain Text)',
        type: 'text',
        required: false,
        helpText: 'Plain text reply body.',
      },
      {
        key: 'html',
        label: 'Reply Body (HTML)',
        type: 'text',
        required: false,
        helpText: 'HTML reply body.',
      },
      {
        key: 'cc',
        label: 'CC',
        type: 'string',
        required: false,
        helpText: 'CC recipient(s), comma-separated.',
      },
      {
        key: 'bcc',
        label: 'BCC',
        type: 'string',
        required: false,
        helpText: 'BCC recipient(s), comma-separated.',
      },
    ],
    sample: {
      message_id: 'msg_reply456',
      inbox_id: 'agent@agentmail.to',
      thread_id: 'thread_xyz789',
      from: 'agent@agentmail.to',
      to: 'sender@example.com',
      subject: 'Re: Hello from a customer',
      text: 'Thanks for reaching out!',
      timestamp: '2025-01-15T11:00:00Z',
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
