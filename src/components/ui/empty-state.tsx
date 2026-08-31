import { Inbox } from "lucide-react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-surface-100 text-surface-500">
        <Inbox className="size-6" />
      </div>
      <p className="text-sm font-semibold text-surface-800">{title}</p>
      {description && (
        <p className="max-w-sm text-sm text-surface-500">{description}</p>
      )}
      {action}
    </div>
  );
}
