// src/components/MarkdownRenderer.jsx
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import CodeBlockPre from '@/components/CodeBlockPre';

export default function MarkdownRenderer({ content }) {
  return (
    <article
      className="prose prose-slate lg:prose-lg max-w-none dark:prose-invert
                 prose-headings:font-extrabold prose-headings:tracking-tight
                 prose-headings:text-slate-900 dark:prose-headings:text-white
                 prose-a:text-indigo-600 dark:prose-a:text-indigo-400 prose-a:no-underline hover:prose-a:underline
                 prose-code:text-indigo-600 dark:prose-code:text-indigo-300 prose-code:before:content-none prose-code:after:content-none
                 prose-h2:scroll-mt-24 prose-h3:scroll-mt-24"
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{ pre: CodeBlockPre }}
      >
        {content || ''}
      </ReactMarkdown>
    </article>
  );
}
