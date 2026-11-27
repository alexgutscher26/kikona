import code from '@content/Components/MentionInput/MentionInput.jsx?raw';
import css from '@content/Components/MentionInput/MentionInput.css?raw';
import tailwind from '@tailwind/Components/MentionInput/MentionInput.jsx?raw';
import tsCode from '@ts-default/Components/MentionInput/MentionInput.tsx?raw';
import tsTailwind from '@ts-tailwind/Components/MentionInput/MentionInput.tsx?raw';

export const mentionInput = {
  dependencies: ``,
  usage: `import { useState } from 'react';
import MentionInput, { serializeMentions } from './MentionInput';

const people = [
  { id: 'u1', name: 'Maya Chen', role: 'Design lead' },
  { id: 'u2', name: 'Theo Park', role: 'Engineer' }
];
const channels = [
  { id: 'c1', name: 'launch', description: 'Release planning', members: 14 }
];

function CommentBox() {
  const [value, setValue] = useState({ text: '', mentions: [] });

  return (
    <MentionInput
      aria-label="Comment"
      placeholder="Write a comment, @ to mention"
      people={people}
      channels={channels}
      value={value}
      onChange={setValue}
      submitOnEnter
      onSubmit={next => {
        save(serializeMentions(next));
        setValue({ text: '', mentions: [] });
      }}
    />
  );
}`,
  code,
  css,
  tailwind,
  tsCode,
  tsTailwind
};
