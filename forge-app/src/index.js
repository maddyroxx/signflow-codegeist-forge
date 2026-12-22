import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';

const resolver = new Resolver();

function extractText(node) {
  if (!node) return '';
  if (Array.isArray(node)) return node.map(extractText).filter(Boolean).join(' ');
  if (typeof node !== 'object') return '';
  if (node.type === 'text' && typeof node.text === 'string') return node.text;
  const own = typeof node.text === 'string' ? node.text : '';
  const nested = node.content ? extractText(node.content) : '';
  return [own, nested].filter(Boolean).join(' ');
}

resolver.define('getIssueContent', async (req) => {
  const issueKey = req.context.extension.issue.key;
  const response = await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=summary,description,status,issuetype`
  );

  if (!response.ok) {
    throw new Error(`Jira returned ${response.status} while reading ${issueKey}`);
  }

  const issue = await response.json();
  const fields = issue.fields || {};
  return {
    key: issue.key,
    summary: fields.summary || 'Untitled issue',
    description: extractText(fields.description) || 'No description was provided for this issue.',
    status: fields.status?.name || 'Unknown',
    issueType: fields.issuetype?.name || 'Issue',
  };
});

resolver.define('translateText', async ({ payload }) => {
  const text = (payload?.text || '').trim();
  if (!text) throw new Error('There is no issue text to translate.');
  if (text.length > 500) throw new Error('Please keep the text under 500 characters for this demo.');

  const baseUrl = process.env.SIGNFLOW_API_URL;
  if (!baseUrl) {
    return {
      connected: false,
      message: 'The SignFlow translation API has not been connected yet. The Jira issue is loaded and ready; configure SIGNFLOW_API_URL after deploying the SignFlow backend.',
    };
  }

  const response = await fetch(`${baseUrl.replace(/\/$/, '')}/api/translate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ english_text: text }),
  });

  if (!response.ok) {
    throw new Error(`SignFlow API returned ${response.status}. Check the backend URL and deployment.`);
  }

  const result = await response.json();
  return { connected: true, ...result };
});

export const handler = resolver.getDefinitions();
