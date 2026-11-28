import code from '@content/Components/RichTextEditor/RichTextEditor.jsx?raw';
import css from '@content/Components/RichTextEditor/RichTextEditor.css?raw';
import tailwind from '@tailwind/Components/RichTextEditor/RichTextEditor.jsx?raw';
import tsCode from '@ts-default/Components/RichTextEditor/RichTextEditor.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/RichTextEditor/RichTextEditor.tsx?raw';

export const richTextEditor = {
  usage: `import { useRef, useState } from 'react';
import RichTextEditor from './RichTextEditor';

function PostEditor() {
  const editor = useRef(null);
  const [doc, setDoc] = useState(null);

  return (
    <>
      <RichTextEditor
        ref={editor}
        aria-label="Post body"
        placeholder="Write your update"
        defaultMarkdown={'# Release notes\\n\\n- Faster search\\n- New **dark** theme'}
        onChange={setDoc}
      />

      <button type="button" disabled={!doc || doc.empty} onClick={() => save(doc.markdown)}>
        Publish
      </button>

      <button type="button" onClick={() => editor.current?.undo()}>
        Undo
      </button>
    </>
  );
}`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
