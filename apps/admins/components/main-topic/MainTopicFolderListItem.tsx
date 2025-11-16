'use client';

import { useState } from 'react';
import { MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ContentTreeFolder } from '@/lib/actions/content-tree-actions';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@jindc/ui/components/dropdown-menu';
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@jindc/ui/components/tooltip';
import { truncateString } from '@/lib/utils/string-utils';

const FOLDER_NAME_MAX_LENGTH = 18;

interface MainTopicFolderListItemProps {
  folder: ContentTreeFolder;
  onEdit?: (folder: ContentTreeFolder) => void;
  onDelete?: (folder: ContentTreeFolder) => void;
}

export default function MainTopicFolderListItem({
  folder,
  onEdit,
  onDelete,
}: MainTopicFolderListItemProps): React.ReactElement {
  const { i18n, t } = useTranslation('topics');
  const displayName = i18n.language === 'ar' ? folder.name_ar : folder.name_en;
  const truncatedName = truncateString(displayName, FOLDER_NAME_MAX_LENGTH);

  const [open, setOpen] = useState(false);

  const nameContent = (
    <span className="text-sm font-medium text-brand-primary truncate break-words">
      {truncatedName}
    </span>
  );

  return (
    <div className="flex w-full max-w-[14rem] items-center justify-between gap-3 rounded-full border border-blue-100 bg-neutral-white px-4 py-2 shadow-sm min-w-[200px]">
      <div className="flex items-center gap-3">
        <DropdownMenu open={open} onOpenChange={setOpen}>
          <DropdownMenuTrigger asChild>
            <button
              className="flex items-center justify-center p-1 hover:opacity-70 transition-opacity focus:outline-none flex-shrink-0"
              aria-label="More options"
              onClick={(event) => event.stopPropagation()}
            >
              <MoreVertical className="w-5 h-5 text-brand-primary" />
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
                onEdit?.(folder);
              }}
            >
              <Pencil className="w-4 h-4 mr-2" />
              <span>{t('editFolder')}</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={(event) => {
                event.preventDefault();
                setOpen(false);
                onDelete?.(folder);
              }}
              variant="destructive"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              <span>{t('deleteFolder')}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {displayName.length > FOLDER_NAME_MAX_LENGTH ? (
          <Tooltip>
            <TooltipTrigger asChild>{nameContent}</TooltipTrigger>
            <TooltipContent>{displayName}</TooltipContent>
          </Tooltip>
        ) : (
          nameContent
        )}
      </div>
    </div>
  );
}
