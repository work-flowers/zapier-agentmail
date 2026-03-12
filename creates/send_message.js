// Action: Send a new email message from an inbox.

const perform = async (z, bundle) => {
  const inboxId = bundle.inputData.inbox_id;

  const body = {
    to: bundle.inputData.to.split(',').map((e) => e.trim()),
    subject: bundle.inputData.subject,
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
    url: `https://api.agentmail.to/v0/inboxes/${encodeURIComponent(inboxId)}/messages/send`,
    method: 'POST',
    body,
  });

  return response.data;
};

module.exports = {
  key: 'send_message',
  noun: 'Message',
  display: {
    label: 'Send Email',
    description: 'Sends a new email message from an AgentMail inbox.',
  },
  operation: {
    perform,
    inputFields: [
      {
        key: 'inbox_id',
        label: 'From Inbox',
        type: 'string',
        required: true,
        dynamic: 'list_inboxes.id.label',
        helpText: 'The inbox to send the email from.',
      },
      {
        key: 'to',
        label: 'To',
        type: 'string',
        required: true,
        helpText: 'Recipient email address(es), comma-separated.',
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
      {
        key: 'subject',
        label: 'Subject',
        type: 'string',
        required: true,
      },
      {
        key: 'text',
        label: 'Body (Plain Text)',
        type: 'text',
        required: false,
        helpText: 'Plain text version of the email body.',
      },
      {
        key: 'html',
        label: 'Body (HTML)',
        type: 'text',
        required: false,
        helpText: 'HTML version of the email body.',
      },
    ],
    sample: {
      message_id: 'msg_abc123',
      inbox_id: 'agent@agentmail.to',
      thread_id: 'thread_xyz789',
      from: 'agent@agentmail.to',
      to: 'recipient@example.com',
      subject: 'Hello from AgentMail',
      text: 'This is a test message.',
      timestamp: '2025-01-15T10:30:00Z',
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
