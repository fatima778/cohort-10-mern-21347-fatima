import type { ReactElement } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';

interface RichTextViewerProps {
  content: string;
}

// shows the note as read only text. The editor only keeps the tags it knows,
// so unknown or unsafe html from the database is not shown
export default function RichTextViewer({ content }: RichTextViewerProps): ReactElement | null {
  const editor = useEditor({
    extensions: [StarterKit],
    content,
    editable: false,
  });

  if (!editor) {
    return null;
  }

  return (
    <div className="note-content">
      <EditorContent editor={editor} />
    </div>
  );
}
