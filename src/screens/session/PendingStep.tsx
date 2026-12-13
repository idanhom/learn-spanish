/** A step whose runner is not built yet (story player, dialogue UI): skipping leaves it open for next time. */
import { t } from '../../copy';
import { stepRunner, type StepRunnerKey, type StepRunnerProps } from '../../app/step-registry';

export function PendingStep({ onDone }: { onDone: (completed: boolean) => void }) {
  return (
    <div class="card">
      <p>{t('session.pending')}</p>
      <button type="button" class="btn btn-primary" onClick={() => onDone(false)}>
        {t('session.skip')}
      </button>
    </div>
  );
}

/** The registered runner for `key`, or the pending step. */
export function Registered({ k, ...props }: StepRunnerProps & { k: StepRunnerKey }) {
  const R = stepRunner(k);
  return R ? <R {...props} /> : <PendingStep onDone={props.onDone} />;
}
