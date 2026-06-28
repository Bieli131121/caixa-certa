import type { ReactNode } from "react";

interface Props {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: Props) {
  return (
    <div className="border border-dashed border-line rounded-xl bg-white px-6 py-10 text-center">
      <div className="font-display text-lg mb-1">{title}</div>
      <div className="text-sm text-inksoft mb-4">{description}</div>
      {action}
    </div>
  );
}
