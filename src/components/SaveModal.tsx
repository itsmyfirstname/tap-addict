import { Copy, Download, LogOut, Upload } from 'lucide-react';
import { useState } from 'react';
import { deserializeState, serializeState, type GameState } from '../engine';
import type { SyncStatus } from '../sync/useCloudSave';
import { Sheet } from './Sheet';
import { Button } from './ui';

interface SaveModalProps {
  open: boolean;
  state: GameState;
  player: string;
  status: SyncStatus;
  onSwitchPlayer(): void;
  onClose(): void;
  onImport(state: GameState): void;
  onReset(): void;
}

const STATUS_TEXT: Record<SyncStatus, string> = {
  saved: 'Your game is saved online.',
  saving: 'Saving your game online…',
  offline: "Can't reach the server. Your game is safe on this device and will save online later.",
  'signed-out': 'You are signed out. Refresh the page and enter your PIN to save online.',
};

export function SaveModal({ open, ...props }: SaveModalProps) {
  // Mounting on open resets the draft text and any pending confirmation.
  return open ? <SaveSheet {...props} /> : null;
}

function SaveSheet({ state, player, status, onSwitchPlayer, onClose, onImport, onReset }: Omit<SaveModalProps, 'open'>) {
  const [draft, setDraft] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(serializeState(state));
      setMessage({ ok: true, text: 'Save copied. Paste it on your other device.' });
    } catch {
      setMessage({ ok: false, text: 'Your browser blocked copying. Download the file instead.' });
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([serializeState(state)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tap-addict-save.json';
    link.click();
    // Revoking right away can cancel the download in some browsers.
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  const importSave = () => {
    const loaded = deserializeState(draft.trim());
    if (!loaded) {
      setMessage({ ok: false, text: "That isn't a valid Tap Addict save. Your current game is unchanged." });
      return;
    }
    onImport(loaded);
    onClose();
  };

  return (
    <Sheet title="Save and settings" subtitle={STATUS_TEXT[status]} onClose={onClose}>
      <dl className="mb-4 grid grid-cols-3 gap-2 text-center">
        {(
          [
            ['Merges', state.stats.totalMerges],
            ['Orders', state.stats.ordersCompleted],
            ['Taps', state.stats.tapsCount],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse rounded-xl bg-[#f8e7c8] py-2">
            <dt className="text-xs text-[#7a5a44]">{label}</dt>
            <dd className="text-lg font-extrabold tabular-nums">{value.toLocaleString()}</dd>
          </div>
        ))}
      </dl>

      <div className="mb-4 flex items-center justify-between gap-2">
        <p className="font-extrabold">Player {player.replace('p', '')}</p>
        <Button onClick={onSwitchPlayer}>
          <LogOut size={16} aria-hidden /> Switch player
        </Button>
      </div>

      <h3 className="mb-2 font-extrabold">Back up this game</h3>
      <div className="mb-4 grid grid-cols-2 gap-2">
        <Button onClick={copy}>
          <Copy size={16} aria-hidden /> Copy save
        </Button>
        <Button onClick={download}>
          <Download size={16} aria-hidden /> Download
        </Button>
      </div>

      <h3 className="mb-2 font-extrabold">Load a save</h3>
      <label className="mb-2 flex min-h-10 cursor-pointer items-center justify-center gap-1 rounded-xl border-2 border-dashed border-[#b98d58] text-sm font-bold focus-within:outline-2">
        <Upload size={16} aria-hidden /> Choose a file
        <input
          type="file"
          accept=".json,application/json"
          className="sr-only"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (file) setDraft(await file.text());
          }}
        />
      </label>
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        rows={3}
        aria-label="Save text"
        placeholder="Or paste save text here"
        className="w-full rounded-xl border-2 border-[#d9b98a] bg-white p-2 font-mono text-base select-text"
      />
      <Button tone="primary" className="mt-2 w-full" disabled={!draft.trim()} onClick={importSave}>
        Replace current game with this save
      </Button>
      <p role="status" className={`mt-2 min-h-5 text-sm font-semibold ${message?.ok ? 'text-[#2f7d3b]' : 'text-[#b8322a]'}`}>
        {message?.text}
      </p>

      <div className="mt-3 border-t-2 border-[#ecd6b0] pt-3">
        {confirmingReset ? (
          <>
            <p className="mb-2 text-sm font-semibold">This erases all progress and can't be undone.</p>
            <div className="grid grid-cols-2 gap-2">
              <Button onClick={() => setConfirmingReset(false)}>Keep playing</Button>
              <Button
                tone="danger"
                onClick={() => {
                  onReset();
                  onClose();
                }}
              >
                Erase and restart
              </Button>
            </div>
          </>
        ) : (
          <Button className="w-full" onClick={() => setConfirmingReset(true)}>
            Start over
          </Button>
        )}
      </div>
    </Sheet>
  );
}
