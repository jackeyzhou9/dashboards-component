/** js 代码提示 */
export function javascriptFunctions(monaco: any) {
    return [
        {
            label: 'Text_Simple',
            kind: monaco.languages.CompletionItemKind.Text,
            insertText: 'Text_Simple',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: '文本插入'
            // range: {
            //     startLineNumber: 1,
            //     startColumn: 1,
            //     endLineNumber: 1,
            //     endColumn: 1
            // }
        },
        {
            label: 'Function_Simple',
            kind: monaco.languages.CompletionItemKind.Function,
            insertText: 'Function_Simple()',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: '函数插入'
            // range: {
            //     startLineNumber: 1,
            //     startColumn: 1,
            //     endLineNumber: 1,
            //     endColumn: 1
            // }
        },
        {
            label: 'Keyword_Simple',
            kind: monaco.languages.CompletionItemKind.Keyword,
            // eslint-disable-next-line no-template-curly-in-string
            insertText: 'Keyword_Simple(${1:condition})',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: '关键字插入'
            // range: {
            //     startLineNumber: 1,
            //     startColumn: 1,
            //     endLineNumber: 1,
            //     endColumn: 1
            // }
        },
        {
            label: 'Snippet_Simple',
            kind: monaco.languages.CompletionItemKind.Snippet,
            // eslint-disable-next-line no-template-curly-in-string
            insertText: ['if (${1:condition}) {', '\t$0', '} else {', '\t', '}'].join('\n'),
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: '代码片段插入'
            // range: {
            //     startLineNumber: 1,
            //     startColumn: 1,
            //     endLineNumber: 1,
            //     endColumn: 1
            // }
        }
    ]
}
