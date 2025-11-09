'use client';
import { useState } from 'react';
import { MoreVertical, Plus, Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  CustomDropdownMenu,
  CustomDropdownMenuItem,
} from './CustomDropdownMenu';
import type { Topic } from '@/lib/actions/topic-actions';

export interface MainTopicListItemProps {
  topic: Topic;
  onAdd?: (topic: Topic) => void;
  onEdit?: (topic: Topic) => void;
  onDelete?: (topic: Topic) => void;
}

export default function MainTopicListItem({
  topic,
  onAdd,
  onEdit,
  onDelete,
}: MainTopicListItemProps): React.ReactElement {
  const { t, i18n } = useTranslation('topics');
  const displayName = i18n.language === 'ar' ? topic.name_ar : topic.name_en;
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center justify-between px-4 py-3 rounded-lg bg-blue-50 border border-blue-50 text-neutral-rich-black gap-3">
      {/* Three Dots Dropdown Menu - Left side */}
      <CustomDropdownMenu
        open={open}
        onOpenChange={setOpen}
        align={i18n.language === 'ar' ? 'end' : 'start'}
        side="bottom"
        sideOffset={8}
        alignOffset={0}
        className="min-w-[150px]"
        trigger={
          <button
            className="flex items-center justify-center p-1 hover:opacity-70 transition-opacity focus:outline-none flex-shrink-0"
            aria-label="More options"
          >
            <MoreVertical className="w-5 h-5 text-neutral-rich-black" />
          </button>
        }
      >
        <CustomDropdownMenuItem
          onClick={(e) => {
            e.stopPropagation();
            setOpen(false);
            onAdd?.(topic);
          }}
        >
          <Plus className="w-4 h-4 mr-2" />
          <span>{t('addSubTopic')}</span>
        </CustomDropdownMenuItem>
        <CustomDropdownMenuItem
          onClick={(e) => {
            e.stopPropagation();
            setOpen(false);
            onEdit?.(topic);
          }}
        >
          <Pencil className="w-4 h-4 mr-2" />
          <span>{t('editSubTopic')}</span>
        </CustomDropdownMenuItem>
        <CustomDropdownMenuItem
          onClick={(e) => {
            e.stopPropagation();
            setOpen(false);
            onDelete?.(topic);
          }}
          variant="destructive"
        >
          <Trash2 className="w-4 h-4 mr-2" />
          <span>{t('deleteSubTopic')}</span>
        </CustomDropdownMenuItem>
      </CustomDropdownMenu>

      {/* Topic Name and Count - Right side */}
      <div className="flex-1 flex items-center justify-between gap-3 min-w-0 text-brand-primary ">
        <span className="text-sm font-medium truncate">{displayName}</span>
        {/* Count */}
        <span className="text-sm font-semibold font-english flex-shrink-0">
          {topic.children_count}
        </span>
      </div>
    </div>
  );
}
