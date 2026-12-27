interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl bg-zinc-50 px-6 py-14 text-center dark:bg-zinc-900">
      {icon}
      <p className="text-[15px] font-medium">{title}</p>
      <p className="max-w-sm text-[13px] text-zinc-500">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
