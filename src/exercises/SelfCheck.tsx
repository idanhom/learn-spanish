/**
 * The learner's own check after a model (speak, free produce): three labelled choices, no numbers and no score
 * (SPK-18, MTH-17). The result goes on a `production` event as `yes`, `partly` or `not_yet`; one pick only.
 */
import { useState } from 'preact/hooks';

export type SelfResult = 'yes' | 'partly' | 'not_yet';
const VALUES: readonly SelfResult[] = ['yes', 'partly', 'not_yet'];

export interface SelfCheckProps {
  question: string;
  labels: [string, string, string];
  onPick: (s: SelfResult) => void;
}

export function SelfCheck({ question, labels, onPick }: SelfCheckProps) {
  const [picked, setPicked] = useState<SelfResult | null>(null);
  return (
    <fieldset class="selfcheck">
      <legend>{question}</legend>
      <div class="btn-row">
        {VALUES.map((v, i) => (
          <button
            key={v}
            type="button"
            class={i === 0 ? 'btn btn-primary' : 'btn'}
            disabled={picked !== null}
            aria-pressed={picked === v}
            onClick={() => {
              if (picked) return;
              setPicked(v);
              onPick(v);
            }}
          >
            {labels[i]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
