const listInboxes = require('./triggers/list_inboxes');
const newMessage = require('./triggers/new_message');
const newThread = require('./triggers/new_thread');

const sendMessage = require('./creates/send_message');
const replyToMessage = require('./creates/reply_to_message');
const forwardMessage = require('./creates/forward_message');

const findInbox = require('./searches/find_inbox');
const findThread = require('./searches/find_thread');

// Middleware: attach Bearer token to every outgoing request.
const addAuthHeader = (request, z, bundle) => {
  if (bundle.authData.api_key) {
    request.headers.Authorization = `Bearer ${bundle.authData.api_key}`;
  }
  return request;
};

// Middleware: surface friendly error messages from the API.
const handleErrors = (response, z, bundle) => {
  if (response.status === 401) {
    throw new z.errors.ExpiredAuthError('Your API key is invalid or expired. Please reconnect your AgentMail account.');
  }
  if (response.status === 403) {
    throw new z.errors.Error('You do not have permission to perform this action.', 'Forbidden', 403);
  }
  if (response.status === 429) {
    const retryAfter = parseInt(response.headers.get('retry-after'), 10) || 60;
    throw new z.errors.ThrottledError('Rate limit exceeded.', retryAfter);
  }
  return response;
};

const authentication = {
  type: 'custom',
  fields: [
    {
      key: 'api_key',
      label: 'API Key',
      type: 'password',
      required: true,
      helpText: 'Your AgentMail API key. Find it at [agentmail.to](https://agentmail.to).',
    },
  ],
  test: async (z, bundle) => {
    const response = await z.request({
      url: 'https://api.agentmail.to/v0/organizations',
    });
    return response.data;
  },
  connectionLabel: (z, bundle) => {
    // Use the org name if available, otherwise generic label.
    return bundle.inputData.name || 'AgentMail Account';
  },
};

module.exports = {
  version: require('./package.json').version,
  platformVersion: require('zapier-platform-core').version,

  authentication,

  flags: {
    cleanInputData: false,
  },

  beforeRequest: [addAuthHeader],
  afterResponse: [handleErrors],

  triggers: {
    [listInboxes.key]: listInboxes,
    [newMessage.key]: newMessage,
    [newThread.key]: newThread,
  },

  creates: {
    [sendMessage.key]: sendMessage,
    [replyToMessage.key]: replyToMessage,
    [forwardMessage.key]: forwardMessage,
  },

  searches: {
    [findInbox.key]: findInbox,
    [findThread.key]: findThread,
  },
};
