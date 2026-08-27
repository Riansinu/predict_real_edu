import { Send } from 'lucide-react';
import { useState } from 'react';
import type { DialogueMessage, TutorResponse } from '../../types';
import { Button } from '../common/Button';

type Props = {
  tutor?: TutorResponse;
  dialogue: DialogueMessage[];
  disabled?: boolean;
  onReply: (message: string) => void;
  onTransfer: () => void;
};

export default function SocraticPanel({ tutor, dialogue, disabled, onReply, onTransfer }: Props) {
  const [reply, setReply] = useState('');
  const turnCount = dialogue.filter((m) => m.role === 'student').length;
  const done = tutor?.isConceptCorrected || turnCount >= 4 || tutor?.shouldContinue === false;
  return (
    <section className="instrument rounded-lg border-cyan/25 p-5">
      <p className="small-label">Socratic Guide</p>
      <div className="mt-4 space-y-3">
        {dialogue.map((message, index) => (
          <div key={`${message.role}-${index}`} className={message.role === 'tutor' ? 'border-l-2 border-cyan pl-3 text-white' : 'ml-6 rounded-md border border-white/10 bg-white/5 p-3 text-white/75'}>
            {message.content}
          </div>
        ))}
      </div>
      {!done ? (
        <div className="mt-5 flex gap-2">
          <input
            disabled={disabled}
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            placeholder="Answer the question in your own words..."
            className="min-w-0 flex-1 rounded-md border border-white/10 bg-black/25 px-3 text-sm outline-none focus:border-cyan"
          />
          <Button
            disabled={!reply.trim() || disabled}
            onClick={() => {
              onReply(reply);
              setReply('');
            }}
            aria-label="Send reply"
          >
            <Send size={16} />
          </Button>
        </div>
      ) : (
        <div className="mt-5 flex items-center justify-between gap-4">
          <p className="text-sm text-white/65">Ready for a new scenario with the same idea?</p>
          <Button onClick={onTransfer}>TRANSFER</Button>
        </div>
      )}
    </section>
  );
}
