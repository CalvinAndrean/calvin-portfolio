import type { Project } from './projects';
// MOSTRANS work. Public rules: company name and numbers are fine; internal project names, tools and architecture are not.
const node = (label: string, detail: string) => ({ label, type: '', detail });
export const work: Project[] = [
  {
    slug: 'system-documentation', title: 'System Documentation Automation', short: 'Software that can explain itself.', category: 'AI & automation', period: 'MOSTRANS', kind: 'system',
    summary: 'Turns code changes into living documentation, then into a knowledge system that QA, product and developers can ask.',
    role: 'AI engineer. I built the workflow, documentation logic, embedding, graph conversion, knowledge ingestion and retrieval.',
    context: 'Code shows what changed. It rarely shows why. Every sprint moved 12 to 20 features, and people learned how the system worked by reading the source.',
    approach: [
      'Generate high-level documentation for management and internal users, and low-level documentation for developers, support, product and infrastructure.',
      'Turn those documents into knowledge using vector and graph retrieval together. Vectors find what is similar. The graph finds what is related.',
      'Put it to work through a QA agent, a product agent and an MCP server for developers.',
    ],
    outcome: 'Writing documentation took an estimated 3 to 5 developer hours a sprint. It now takes under 45 minutes.',
    stack: [],
    nodes: [node('Code changes', 'Each sprint is picked up while it is still moving.'), node('Two kinds of docs', 'High level for the business, low level for the people building it.'), node('Shared knowledge', 'Similar and related information, found together.'), node('Useful answers', 'Test scenarios, project charters, developer tasks and direct answers.')],
  },
  {
    slug: 'customs-document-reader', title: 'Customs Document Reader', short: 'Every format, one reader.', category: 'AI & automation', period: 'MOSTRANS', kind: 'data',
    summary: 'Reads import and export documents in widely different formats and turns them into data for customs clearance.',
    role: 'Tech lead', context: 'No two import or export documents look alike. Customs clearance still needs the same facts out of every one of them.',
    approach: ['Benchmark OCR and AI models against the real customs task.', 'Build the extraction workflow around the results.', 'Track accuracy and its trend on a dashboard.'],
    outcome: '93% overall accuracy across varied import and export documents.',
    stack: [],
    nodes: [node('Any layout', 'Import and export documents, in whatever format they arrive.'), node('Model benchmark', 'OCR and AI models compared on the real task.'), node('Extraction', 'The fields customs clearance needs, as structured data.'), node('Accuracy trend', '93% overall, tracked on a dashboard.')],
  },
  {
    slug: 'document-ocr-platform', title: 'Document OCR Platform', short: 'OCR you can tune and test.', category: 'AI & automation', period: 'MOSTRANS', kind: 'system',
    summary: 'A general-purpose OCR platform with document management, chat, prompt tuning and accuracy testing.',
    role: 'Tech lead', context: 'Different documents need different extraction strategies, and a way to tell which strategy works.',
    approach: ['Manage documents and chat with their contents.', 'Tune extraction with prompts and a custom dictionary.', 'Test accuracy before relying on a change.'],
    outcome: 'One place to extract, tune and evaluate, whatever the document.',
    stack: [],
    nodes: [node('Library', 'Documents, organised and searchable.'), node('Tuning', 'Prompts and a custom dictionary shape the extraction.'), node('Testing', 'Accuracy tests show whether a change helped.'), node('Chat', 'Ask a document a question.')],
  },
  {
    slug: 'sop-agent', title: 'SOP Agent', short: 'The right procedure, on request.', category: 'AI & automation', period: 'MOSTRANS', kind: 'system',
    summary: 'An assistant that finds and explains company procedures, including the ones inside scanned pages and images.',
    role: 'Developer', context: 'A procedure only helps if people can find it, and if the version they find is current.',
    approach: ['Refresh the source procedures automatically every day.', 'Read text, scans and images so nothing is skipped.', 'Monitor and evaluate the answers.'],
    outcome: 'Answers grounded in current procedures, with evaluation built in.',
    stack: [],
    nodes: [node('Procedures', 'Synchronised daily, so answers stay current.'), node('Reading', 'Text, scans and images are all understood.'), node('Answering', 'The relevant procedure, explained in context.'), node('Checking', 'Answers are monitored and evaluated.')],
  },
  {
    slug: 'branch-automation', title: 'Branch Automation', short: 'Three minutes, now thirty seconds.', category: 'AI & automation', period: 'MOSTRANS', kind: 'system',
    summary: 'A bot that creates development branches in the background.',
    role: 'Developer', context: 'Small repeated steps add up. Creating a branch was one of them.',
    approach: ['Move branch creation into a bot.', 'Process requests in the background so nobody waits.'],
    outcome: 'Branch creation went from about 3 minutes to about 30 seconds.',
    stack: [],
    nodes: [node('Request', 'A developer asks for a branch.'), node('Background work', 'The bot handles it while they keep going.'), node('Ready', 'About 30 seconds later, the branch exists.')],
  },
];
