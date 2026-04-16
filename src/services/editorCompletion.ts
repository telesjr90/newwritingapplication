import type { languages, Position, Range } from 'monaco-editor';
import { Character } from '@/services/types/character';
import { Throughline } from '@/services/types/throughline';

export interface CompletionContext {
  characters: Character[];
  throughlines: Throughline[];
  snippets: Record<string, string>;
}

const createRange = (
  model: languages.TextModel,
  position: Position,
  text: string
): Range => {
  const word = model.getWordUntilPosition(position);
  return {
    startLineNumber: position.lineNumber,
    endLineNumber: position.lineNumber,
    startColumn: word.startColumn,
    endColumn: word.endColumn,
  };
};

export const registerCompletionProvider = (
  monaco: typeof import('monaco-editor'),
  context: CompletionContext
) => {
  monaco.languages.registerCompletionItemProvider('enhanced-markdown', {
    triggerCharacters: ['{', '@', '#'],
    provideCompletionItems: (model, position) => {
      const lineContent = model.getLineContent(position.lineNumber);
      const textUntilPosition = lineContent.substring(0, position.column - 1);
      const range = createRange(model, position, textUntilPosition);

      const suggestions: languages.CompletionItem[] = [];

      // Character references
      if (textUntilPosition.endsWith('{{character:')) {
        suggestions.push(
          ...context.characters.map(char => ({
            label: char.name,
            kind: monaco.languages.CompletionItemKind.Reference,
            insertText: `${char.name}}}`,
            detail: `Character: ${char.role}`,
            documentation: {
              value: char.bio || 'No description available',
            },
            range,
          }))
        );
      }

      // Throughline references
      if (textUntilPosition.endsWith('{{throughline:')) {
        suggestions.push(
          ...context.throughlines.map(tl => ({
            label: tl.title,
            kind: monaco.languages.CompletionItemKind.Reference,
            insertText: `${tl.title}}}`,
            detail: 'Throughline',
            documentation: {
              value: tl.description || 'No description available',
            },
            range,
          }))
        );
      }

      // Snippets
      if (textUntilPosition.endsWith('#')) {
        suggestions.push(
          ...Object.entries(context.snippets).map(([key, value]) => ({
            label: key,
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: value,
            detail: `Snippet: ${key}`,
            documentation: { value: `Template: ${value}` },
            range,
          }))
        );
      }

      // Markdown syntax
      if (textUntilPosition.endsWith('@')) {
        const markdownSuggestions: languages.CompletionItem[] = [
          {
            label: 'header1',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: '# ',
            detail: 'Header 1',
            range,
          },
          {
            label: 'header2',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: '## ',
            detail: 'Header 2',
            range,
          },
          {
            label: 'bold',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: '**${1:text}**',
            insertTextRules:
              monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: 'Bold text',
            range,
          },
          {
            label: 'italic',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: '*${1:text}*',
            insertTextRules:
              monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: 'Italic text',
            range,
          },
        ];

        suggestions.push(...markdownSuggestions);
      }

      return { suggestions };
    },
  });
};
