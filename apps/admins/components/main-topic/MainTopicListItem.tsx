'use client';
import { useState } from 'react';
import {
  MoreVertical,
  Plus,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@jindc/ui/components/dropdown-menu';
import { cn } from '@jindc/ui/lib/utils';
import type { Topic } from '@/lib/actions/topic-actions';
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@jindc/ui/components/tooltip';
import { truncateString } from '@/lib/utils/string-utils';

const TOPIC_NAME_MAX_LENGTH = 18;

export interface MainTopicListItemProps {
  topic: Topic;
  onAdd?: (topic: Topic) => void;
  onEdit?: (topic: Topic) => void;
  onDelete?: (topic: Topic) => void;
  onSelect?: (topic: Topic) => void;
  isActive?: boolean;
  isOpen?: boolean;
  setIsOpen?: (isOpen: boolean) => void;
}

export default function MainTopicListItem({
  topic,
  onAdd,
  onEdit,
  onDelete,
  onSelect,
  isActive = false,
  isOpen = false,
  setIsOpen,
}: MainTopicListItemProps): React.ReactElement {
  const { t, i18n } = useTranslation('topics');
  const displayName = i18n.language === 'ar' ? topic.name_ar : topic.name_en;
  const truncatedName = truncateString(
    displayName ?? '',
    TOPIC_NAME_MAX_LENGTH
  );
  const [open, setOpen] = useState(false);

  const handleSelect = () => {
    onSelect?.(topic);
  };

  return (
    <div
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onClick={handleSelect}
      onKeyDown={(event) => {
        if (!onSelect) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          handleSelect();
        }
      }}
      className={cn(
        'flex items-center justify-between px-4 py-3 rounded-lg border text-neutral-rich-black gap-3 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary/60 focus:ring-offset-2 min-w-[200px]',
        isActive
          ? 'bg-neutral-icon-bg10 border-neutral-aqua20'
          : 'bg-blue-50 border-blue-50 hover:bg-blue-100/80',
        onSelect ? 'cursor-pointer' : ''
      )}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="flex items-center justify-center p-1 rounded-full border border-transparent hover:border-brand-primary/40 transition-colors"
          aria-label={t('subTopics')}
          onClick={(event) => {
            event.stopPropagation();
            setIsOpen?.(!isOpen);
          }}
        >
          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-brand-primary" />
          ) : (
            <ChevronDown className="w-4 h-4 text-brand-primary" />
          )}
        </button>
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="text-sm font-medium truncate text-brand-primary">
              {truncatedName}
            </span>
          </TooltipTrigger>
          <TooltipContent>
            <p>{displayName}</p>
          </TooltipContent>
        </Tooltip>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold font-english text-brand-primary">
          {topic.children_count}
        </span>
        <DropdownMenu open={open} onOpenChange={setOpen}>
          <DropdownMenuTrigger asChild>
            <button
              className="flex items-center justify-center p-1 hover:opacity-70 transition-opacity focus:outline-none flex-shrink-0"
              aria-label="More options"
              onClick={(event) => event.stopPropagation()}
            >
              <MoreVertical className="w-5 h-5 text-neutral-rich-black" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align={i18n.language === 'ar' ? 'end' : 'start'}
            side="bottom"
            sideOffset={8}
            className="min-w-[150px]"
          >
            <DropdownMenuItem
              onSelect={(event) => {
                event.preventDefault();
                setOpen(false);
                onAdd?.(topic);
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              <span>{t('addSubTopic')}</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={(event) => {
                event.preventDefault();
                setOpen(false);
                onEdit?.(topic);
              }}
            >
              <Pencil className="w-4 h-4 mr-2" />
              <span>{t('editSubTopic')}</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={(event) => {
                event.preventDefault();
                setOpen(false);
                onDelete?.(topic);
              }}
              variant="destructive"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              <span>{t('deleteSubTopic')}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
