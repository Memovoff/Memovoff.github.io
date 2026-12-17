import { useRef, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { AlertCircle, CheckCircle2, ImageUp, Loader2, X } from "lucide-react";
import { cn } from "../lib/utils";
import { errMessage, uploadImageFile } from "../lib/github";

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label?: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      {label && <span className="mb-1.5 block text-[12px] font-bold uppercase tracking-[0.08em] text-muted">{label}</span>}
      {children}
      {hint && <span className="mt-1.5 block text-[12px] leading-snug text-muted">{hint}</span>}
    </label>
  );
}

export function TextInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn("input w-full", className)} />;
}

export function TextArea({
  className,
  mono,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { mono?: boolean }) {
  return (
    <textarea
      {...props}
      spellCheck={false}
      className={cn("input w-full resize-y leading-relaxed", mono && "input-mono", className)}
    />
  );
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={cn("input w-full", className)}>
      {children}
    </select>
  );
}

export function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line bg-surface-2 px-3 py-1.5 text-[13px] font-semibold transition-colors hover:border-primary/40">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-[var(--primary)]"
      />
      {label}
    </label>
  );
}

/** Text path field with a thumbnail, upload button and clear button. */
export function ImageField({
  value,
  onChange,
  token,
  placeholder = "/media/... или https://...",
  note = true,
}: {
  value: string;
  onChange: (v: string) => void;
  token: string;
  placeholder?: string;
  note?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const path = await uploadImageFile(file, token);
      onChange(path);
    } catch (e) {
      setError(errMessage(e));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <div className="flex items-stretch gap-2">
        {value ? (
          <span className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface-2">
            <img src={value} alt="" className="h-full w-full object-cover" />
          </span>
        ) : (
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-dashed border-line bg-surface-2 text-muted">
            <ImageUp className="h-4 w-4" />
          </span>
        )}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          spellCheck={false}
          className="input min-w-0 flex-1 font-mono text-[12px]"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="btn btn-ghost btn-sm shrink-0 px-2"
            title="Очистить путь"
            aria-label="Очистить путь"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="btn btn-ghost btn-sm shrink-0"
          title="Загрузить изображение в репозиторий"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageUp className="h-4 w-4" />}
          <span className="hidden sm:inline">{uploading ? "Загрузка…" : "Загрузить"}</span>
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
      </div>
      {error && <p className="mt-1.5 text-[12px] font-semibold text-rose">{error}</p>}
      {note && (
        <p className="mt-1 text-[11.5px] text-muted">
          Загрузка сразу создаёт коммит в репозитории. Файл попадёт в <span className="font-mono">public/media/uploads/</span>
        </p>
      )}
    </div>
  );
}

export type Notice = {
  ok: boolean;
  text: string;
  commitUrl?: string;
};

export function NoticeBar({ notice, onClose, actionsUrl }: { notice: Notice; onClose: () => void; actionsUrl: string }) {
  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-[13px] font-semibold leading-snug",
        notice.ok ? "border-ok/35 bg-ok/10 text-fg" : "border-rose/40 bg-rose/10 text-fg"
      )}
      role="status"
    >
      {notice.ok ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ok" />
      ) : (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose" />
      )}
      <div className="min-w-0 flex-1">
        <span>{notice.text}</span>
        {notice.ok && (
          <span className="mt-1 block text-[12px] font-medium text-muted">
            Статус сборки:{" "}
            <a href={actionsUrl} target="_blank" rel="noreferrer" className="font-bold text-primary hover:underline">
              GitHub Actions ↗
            </a>
            {notice.commitUrl && (
              <>
                {" · "}
                <a href={notice.commitUrl} target="_blank" rel="noreferrer" className="font-bold text-primary hover:underline">
                  Коммит ↗
                </a>
              </>
            )}
          </span>
        )}
      </div>
      <button type="button" onClick={onClose} className="rounded-full p-1 text-muted transition-colors hover:text-fg" aria-label="Скрыть">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function SaveButton({
  dirty,
  busy,
  onSave,
  label = "Сохранить изменения",
}: {
  dirty: boolean;
  busy: boolean;
  onSave: () => void;
  label?: string;
}) {
  return (
    <button type="button" onClick={onSave} disabled={busy || !dirty} className="btn btn-primary">
      {busy && <Loader2 className="h-4 w-4 animate-spin" />}
      {busy ? "Сохранение…" : dirty ? label : "Всё сохранено"}
    </button>
  );
}

export function unixToLocalInput(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function localInputToIso(v: string): string {
  if (!v) return "";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 19);
}
