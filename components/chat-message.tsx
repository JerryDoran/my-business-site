import Image from "next/image";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import logo from "@/assets/icon.png";
import { cn } from "@/lib/utils";

const markdownComponents: Components = {
  // Wide tables scroll on their own instead of stretching the chat panel
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto rounded-lg border border-white/10">
      <table className="my-0">{children}</table>
    </div>
  ),
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
};

const replyStyles = cn(
  "prose prose-sm prose-invert max-w-none break-words leading-relaxed text-slate-300",
  "[&>:first-child]:mt-0 [&>:last-child]:mb-0",
  // Headings
  "prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-white",
  "prose-h1:mb-3 prose-h1:mt-6 prose-h1:text-lg",
  "prose-h2:mb-2 prose-h2:mt-6 prose-h2:text-base",
  "prose-h3:mb-1.5 prose-h3:mt-5 prose-h3:text-sm prose-h3:text-violet-300",
  // Text
  "prose-p:my-3 prose-strong:font-semibold prose-strong:text-white",
  "prose-a:font-medium prose-a:text-violet-300 prose-a:underline-offset-4 hover:prose-a:text-violet-200",
  // Lists
  "prose-ol:my-3 prose-ul:my-3 prose-li:my-1 marker:prose-li:text-violet-400 [&_li>ol]:my-1 [&_li>ul]:my-1",
  // Blocks
  "prose-hr:my-5 prose-hr:border-white/10",
  "prose-blockquote:border-violet-400/50 prose-blockquote:font-normal prose-blockquote:not-italic prose-blockquote:text-slate-300 [&_blockquote_p]:before:content-none [&_blockquote_p]:after:content-none",
  "prose-code:rounded prose-code:bg-white/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:font-medium prose-code:text-violet-200 prose-code:before:content-none prose-code:after:content-none",
  "prose-pre:border prose-pre:border-white/10 prose-pre:bg-black/40 [&_pre_code]:bg-transparent [&_pre_code]:p-0",
  // Tables
  "prose-thead:border-white/10 prose-thead:bg-white/5 prose-tr:border-white/10",
  "prose-th:px-3 prose-th:py-2 prose-td:px-3 prose-td:py-2 prose-td:align-top",
);

export function UserMessage({ content }: { content: string }) {
  return (
    <div className="flex justify-end">
      <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground">
        {content}
      </p>
    </div>
  );
}

function AssistantRow({
  isWorking,
  children,
}: {
  isWorking: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3">
      <Image
        src={logo}
        alt=""
        width={20}
        height={20}
        className={cn(
          "mt-0.5 size-5 shrink-0",
          isWorking &&
            "animate-spin [animation-duration:2.5s] motion-reduce:animate-none",
        )}
      />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function AssistantMessage({
  content,
  isStreaming,
}: {
  content: string;
  isStreaming: boolean;
}) {
  return (
    <AssistantRow isWorking={isStreaming}>
      <div className={replyStyles}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={markdownComponents}
        >
          {content}
        </ReactMarkdown>
      </div>
    </AssistantRow>
  );
}

export function ThinkingMessage() {
  return (
    <AssistantRow isWorking>
      <p
        role="status"
        className="animate-pulse text-sm leading-6 text-slate-400 motion-reduce:animate-none"
      >
        Thinking…
      </p>
    </AssistantRow>
  );
}
