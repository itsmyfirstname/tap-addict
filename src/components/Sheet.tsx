import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';

interface SheetProps {
  title: string;
  subtitle?: string;
  onClose(): void;
  children: ReactNode;
}

/** Modal panel: slides from the bottom on phones, centred on larger screens. */
export function Sheet({ title, subtitle, onClose, children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // The dialog has no padding, so a click on the element itself is a backdrop click.
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="mx-auto mt-auto mb-0 w-full max-w-md rounded-t-3xl border-4 border-b-0 border-[#8a5428] bg-[#fff6e4] p-0 text-[#3a2318] shadow-2xl backdrop:bg-black/60 sm:my-auto sm:rounded-3xl sm:border-b-4"
    >
      <div className="flex max-h-[85dvh] flex-col">
        <header className="flex items-start gap-3 border-b-2 border-[#ecd6b0] px-4 py-3">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-xl font-extrabold">
              {title}
            </h2>
            {subtitle && <p className="text-sm text-[#7a5a44]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-[#ecd6b0] active:scale-95"
          >
            <X size={20} aria-hidden />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </dialog>
  );
}
