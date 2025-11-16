import { cn } from '@jindc/ui/lib/utils';
export default function Card({
  children,
  className,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      className={cn(
        'flex flex-col p-4 bg-neutral-white/50 rounded-2xl border-2 border-neutral-aqua20 shadow-[0_10px_30px_rgba(0,0,0,0.08)] overflow-hidden transition-transform duration-200  ',
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
