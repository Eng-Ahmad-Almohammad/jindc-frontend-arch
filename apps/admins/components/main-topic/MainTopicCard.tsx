'use client';
import { useState } from 'react';
import { Trash2, Pencil } from 'lucide-react';
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@jindc/ui/components/tooltip';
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
  const [arabicTooltipOpen, setArabicTooltipOpen] = useState(false);
  const [englishTooltipOpen, setEnglishTooltipOpen] = useState(false);

  const baseClasses =
    'flex items-center justify-between px-4 py-3 rounded-lg border cursor-pointer transition-colors duration-200 h-[80px] flex-shrink-0';
  const activeClasses = isActive
    ? 'bg-neutral-aqua border-neutral-aqua text-neutral-white'
    : 'hover:bg-neutral-light-grey bg-neutral-icon-bg10 border-neutral-aqua20 text-neutral-rich-black';

  const countColor = isActive ? 'text-neutral-white' : 'text-brand-primary';
  const deleteIconColor = isActive
    ? 'text-neutral-white'
    : 'text-brand-primary-danger';
  const editIconColor = isActive ? 'text-neutral-white' : 'text-neutral-aqua';

  // Helper function to truncate text to 15 characters
  const truncateText = (text: string, maxLength: number = 15): string => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '...';
  };

  const shouldTruncateArabic = topic.name_ar.length > 15;
  const shouldTruncateEnglish = topic.name_en.length > 15;

  return (
    <div
      className={`${baseClasses} ${activeClasses}`}
      onClick={() => onSelect?.(topic)}
    >
      {/* Left side - Names */}
      <div className="flex-1 flex gap-2 items-center">
        {/* Count */}
        <span className={`text-lg font-semibold ${countColor}`}>
          {topic.children_count}
        </span>
        <div className="flex flex-col gap-1">
          {/* Arabic Name with Tooltip */}
          {shouldTruncateArabic ? (
            <Tooltip
              open={arabicTooltipOpen}
              onOpenChange={setArabicTooltipOpen}
            >
              <TooltipTrigger asChild>
                <span
                  className="text-sm font-medium cursor-pointer"
                  onMouseEnter={() => {
                    setArabicTooltipOpen(true);
                  }}
                  onMouseLeave={() => {
                    setArabicTooltipOpen(false);
                  }}
                >
                  {truncateText(topic.name_ar)}
                </span>
              </TooltipTrigger>
              <TooltipContent>
                <p>{topic.name_ar}</p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <span className="text-sm font-medium">{topic.name_ar}</span>
          )}

          {/* English Name with Tooltip */}
          {shouldTruncateEnglish ? (
            <Tooltip
              open={englishTooltipOpen}
              onOpenChange={setEnglishTooltipOpen}
            >
              <TooltipTrigger asChild>
                <span
                  className="text-xs opacity-80 cursor-pointer"
                  onMouseEnter={() => {
                    setEnglishTooltipOpen(true);
                  }}
                  onMouseLeave={() => {
                    setEnglishTooltipOpen(false);
                  }}
                >
                  {truncateText(topic.name_en)}
                </span>
              </TooltipTrigger>
              <TooltipContent>
                <p>{topic.name_en}</p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <span className="text-xs opacity-80">{topic.name_en}</span>
          )}
        </div>
      </div>

      {/* Right side - Count and Actions */}

      {/* Action Icons */}
      <div className="flex gap-1 items-center justify-center">
        {/* Edit Icon */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onEdit?.(topic);
          }}
          className={`${editIconColor} hover:opacity-70 transition-opacity`}
          aria-label="Edit topic"
        >
          <Pencil size={25} className="cursor-pointer" />
        </button>
        {/* Delete Icon */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete?.(topic);
          }}
          className={`${deleteIconColor} hover:opacity-70 transition-opacity`}
          aria-label="Delete topic"
        >
          <Trash2 size={25} className="cursor-pointer" />
        </button>
      </div>
    </div>
  );
}
