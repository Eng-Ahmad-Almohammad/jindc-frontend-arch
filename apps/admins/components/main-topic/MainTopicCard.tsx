'use client';
import { Trash2, Pencil } from 'lucide-react';
import type { Topic } from '@/lib/actions/topic-actions';

export interface MainTopicCardProps {
  topic: Topic;
  isActive?: boolean;
  onSelect?: (topic: Topic) => void;
  onEdit?: (topic: Topic) => void;
  onDelete?: (topic: Topic) => void;
}

export default function MainTopicCard({
  topic,
  isActive = false,
  onSelect,
  onEdit,
  onDelete,
}: MainTopicCardProps): React.ReactElement {
  const baseClasses =
    'flex items-center justify-between px-4 py-3 rounded-lg border cursor-pointer transition-colors duration-200 min-w-[200px] flex-shrink-0';
  const activeClasses = isActive
    ? 'bg-brand-primary border-brand-primary text-neutral-white'
    : 'bg-neutral-white border-neutral-silver-gray text-neutral-rich-black';

  const countColor = isActive ? 'text-neutral-white' : 'text-brand-primary';
  const deleteIconColor = isActive
    ? 'text-neutral-white'
    : 'text-brand-primary-danger';
  const editIconColor = isActive ? 'text-neutral-white' : 'text-brand-primary';

  return (
    <div
      className={`${baseClasses} ${activeClasses}`}
      onClick={() => onSelect?.(topic)}
    >
      {/* Left side - Names */}
      <div className="flex-1 flex flex-col gap-1">
        <span className="text-sm font-medium">{topic.name_ar}</span>
        <span className="text-xs opacity-80">{topic.name_en}</span>
      </div>

      {/* Right side - Count and Actions */}
      <div className="flex items-center gap-3 ml-4">
        {/* Count */}
        <span className={`text-lg font-semibold ${countColor}`}>
          {topic.children_count}
        </span>

        {/* Action Icons */}
        <div className="flex flex-col gap-1">
          {/* Delete Icon */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete?.(topic);
            }}
            className={`${deleteIconColor} hover:opacity-70 transition-opacity`}
            aria-label="Delete topic"
          >
            <Trash2 size={14} />
          </button>
          {/* Edit Icon */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.(topic);
            }}
            className={`${editIconColor} hover:opacity-70 transition-opacity`}
            aria-label="Edit topic"
          >
            <Pencil size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
