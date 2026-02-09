import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DynamicRichTextEditor } from '@/lib/schemas';
import ReactMarkdown from 'react-markdown';

interface RichTextEditorProps {
  editor: DynamicRichTextEditor;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({ editor }) => {
  return (
    <Card className="w-full col-span-full" aria-label={editor.ariaLabel}>
      <CardHeader>
        <CardTitle>{editor.title}</CardTitle>
        {editor.description && <CardDescription>{editor.description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="prose dark:prose-invert max-w-none">
          <ReactMarkdown>{editor.content}</ReactMarkdown>
        </div>
      </CardContent>
    </Card>
  );
};