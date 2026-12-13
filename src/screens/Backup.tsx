/**
 * `#/backup` (ARC-07 to ARC-12): save a backup file, the share sheet where `navigator.canShare({ files })` allows it,
 * and a copyable restore link while the payload fits; import with merge or replace and the 7-day undo; and the
 * storage state, with a button that asks the browser to keep the data (only inside that tap, only after the first
 * completed lesson, ARC-07). Recordings and personal notes go in only when ticked.
 */
import { useEffect, useState } from 'preact/hooks';
import { clock, events, projection, store } from '../app/state';
import { copyLink, buildPayload, saveFile, shareFile } from '../backup/actions';
import { applyUndo } from '../backup/apply';
import { ImportPanel } from '../backup/ImportPanel';
import { backupFileName, linkFits } from '../backup/link';
import { t } from '../copy';
import { latestSnapshot } from '../store/admin';
import { isPersisted, requestPersistence } from '../store/persist';
import { canShareFile } from '../ui/save';

export function BackupScreen() {
  const evs = events.value;
  const [personal, setPersonal] = useState(false);
  const [fits, setFits] = useState<boolean | null>(null);
  const [share, setShare] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [undo, setUndo] = useState(false);
  const [text, setText] = useState('');
  const [incoming, setIncoming] = useState<string | null>(null);
  const lessonDone = evs.some((e) => e.type === 'step' && e.completed && e.context === 'unit');
  const last = [...evs].reverse().find((e) => e.type === 'backup');

  useEffect(() => {
    let live = true;
    void buildPayload(personal).then((p) => {
      if (!live) return;
      setFits(linkFits(p));
      setShare(canShareFile(backupFileName(clock.now()), p));
    });
    return () => {
      live = false;
    };
  }, [personal, evs.length]);
  useEffect(() => {
    void isPersisted().then(setPersisted);
    const s = store.value;
    if (s) void latestSnapshot(s, clock.now()).then((x) => setUndo(x !== undefined));
  }, [evs.length]);

  const onFile = async (f: File | undefined) => {
    if (f) setIncoming((await f.text()).trim());
  };
  const keep = async () => {
    const s = store.value;
    if (s) setPersisted(await requestPersistence(s, clock.now()));
  };
  const undoNow = async () => {
    const s = store.value;
    if (!s) return;
    const back = await applyUndo(s, projection.value, clock.now());
    if (back) events.value = back;
    setUndo(false);
    setMsg(t('backup.undone'));
  };

  return (
    <section class="page">
      <h1>{t('backup.title')}</h1>
      <p>{t('backup.intro')}</p>
      <p class="muted">{last ? t('backup.last', { day: last.day }) : t('backup.never')}</p>
      <label class="check">
        <input type="checkbox" checked={personal} onChange={(e) => setPersonal((e.target as HTMLInputElement).checked)} /> {t('backup.include_personal')}
      </label>
      <div class="btn-row">
        <button type="button" class="btn btn-primary" onClick={() => void saveFile(personal).then(() => setMsg(t('backup.saved')))}>
          {t('backup.save_file')}
        </button>
        {share && (
          <button type="button" class="btn" onClick={() => void shareFile(personal).then((ok) => setMsg(ok ? t('backup.shared') : null))}>
            {t('backup.share')}
          </button>
        )}
        {fits && (
          <button type="button" class="btn" onClick={() => void copyLink(personal).then((r) => { setLink(r.link); setMsg(r.link === null ? t('backup.too_big_for_link') : r.copied ? t('backup.link_copied') : t('backup.link_manual')); })}>
            {t('backup.copy_link')}
          </button>
        )}
      </div>
      {fits === false && <p class="muted">{t('backup.too_big_for_link')}</p>}
      {msg && <p role="status" class="fb-note">{msg}</p>}
      {link && <textarea class="link-box" readOnly rows={3} aria-label={t('backup.link_label')} value={link} onFocus={(e) => (e.target as HTMLTextAreaElement).select()} />}
      <p class="muted">{t('backup.link_privacy')}</p>

      <h2>{t('backup.storage_title')}</h2>
      <p>{persisted === null ? '' : t(persisted ? 'store.persist_granted' : 'store.persist_denied')}</p>
      {persisted === false && lessonDone && (
        <button type="button" class="btn" onClick={() => void keep()}>
          {t('backup.keep_data')}
        </button>
      )}

      <h2>{t('backup.import_title')}</h2>
      <p class="field">
        <label for="backup-file">{t('backup.import_file')}</label>
        <input id="backup-file" type="file" accept=".txt,text/plain" onChange={(e) => void onFile((e.target as HTMLInputElement).files?.[0])} />
      </p>
      <p class="field">
        <label for="backup-text">{t('backup.import_paste')}</label>
        <textarea id="backup-text" class="link-box" rows={3} value={text} onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} />
      </p>
      <button type="button" class="btn" disabled={!text.trim()} onClick={() => setIncoming(text.trim().replace(/^.*#restore=/, ''))}>
        {t('backup.check_backup')}
      </button>
      {incoming && <ImportPanel key={incoming.slice(-24)} payload={incoming} onFinished={() => setUndo(true)} />}
      {undo && !incoming && (
        <div class="btn-row">
          <button type="button" class="btn" onClick={() => void undoNow()}>
            {t('backup.undo')}
          </button>
        </div>
      )}
    </section>
  );
}
