'use client';

import { useState } from 'react';
import {
  MoreVertical,
  Pencil,
  Trash2,
  ChevronDown,
  Plus,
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
import type { Section } from '@/lib/actions/section-actions';
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@jindc/ui/components/tooltip';
import { truncateString } from '@/lib/utils/string-utils';

const SECTION_NAME_MAX_LENGTH = 18;

export interface MainTopicSectionListItemProps {
  section: Section;
  isOpen?: boolean;
  setIsOpen?: (isOpen: boolean) => void;
  isActive?: boolean;
  onSelect?: (section: Section) => void;
  onAddFolder?: (section: Section) => void;
  onEdit?: (section: Section) => void;
  onDelete?: (section: Section) => void;
}

export default function MainTopicSectionListItem({
  section,
  isOpen = false,
  setIsOpen,
  isActive = false,
  onSelect,
  onAddFolder,
  onEdit,
  onDelete,
}: MainTopicSectionListItemProps): React.ReactElement {
  const { t, i18n } = useTranslation('topics');
  const displayName =
    i18n.language === 'ar' ? section.name_ar : section.name_en;
  const truncatedName = truncateString(displayName, SECTION_NAME_MAX_LENGTH);
  const [open, setOpen] = useState(false);

  const handleSelect = () => {
    onSelect?.(section);
  };

  const nameContent = (
    <span className="text-sm font-medium truncate break-words">
      {truncatedName}
    </span>
  );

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
        'flex items-center justify-between px-4 py-2 rounded-full border text-brand-primary gap-3 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary/60 focus:ring-offset-2',
        isActive
          ? 'bg-brand-primary text-neutral-white border-brand-primary/50'
          : 'bg-neutral-icon-bg10 border-neutral-aqua20 hover:bg-neutral-icon-bg10/80 cursor-pointer'
      )}
    >
      <div
        className={cn(
          'flex items-center gap-2 lg:min-w-[10rem] md:min-w-[6rem] sm:min-w-[4rem] max-w-[10rem]',
          isActive ? 'text-neutral-white' : 'text-brand-primary'
        )}
      >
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
            <ChevronUp
              className={cn(
                'w-4 h-4',
                isActive ? 'text-neutral-white' : 'text-brand-primary'
              )}
            />
          ) : (
            <ChevronDown
              className={cn(
                'w-4 h-4',
                isActive ? 'text-neutral-white' : 'text-brand-primary'
              )}
            />
          )}
        </button>
        {displayName.length > SECTION_NAME_MAX_LENGTH ? (
          <Tooltip>
            <TooltipTrigger asChild>{nameContent}</TooltipTrigger>
            <TooltipContent>{displayName}</TooltipContent>
          </Tooltip>
        ) : (
          nameContent
        )}
      </div>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <button
            className={cn(
              'flex items-center justify-center p-1 transition-opacity focus:outline-none flex-shrink-0',
              !isActive && 'hover:opacity-70'
            )}
            aria-label="More options"
            onClick={(event) => event.stopPropagation()}
          >
            <MoreVertical
              className={cn(
                'w-5 h-5',
                isActive ? 'text-neutral-white' : 'text-neutral-rich-black'
              )}
            />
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
              onAddFolder?.(section);
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            <span>{t('addFolder')}</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={(event) => {
              event.preventDefault();
              setOpen(false);
              onEdit?.(section);
            }}
          >
            <Pencil className="w-4 h-4 mr-2" />
            <span>{t('editSubTopic')}</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={(event) => {
              event.preventDefault();
              setOpen(false);
              onDelete?.(section);
            }}
            variant="destructive"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            <span>{t('deleteSubTopic')}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
