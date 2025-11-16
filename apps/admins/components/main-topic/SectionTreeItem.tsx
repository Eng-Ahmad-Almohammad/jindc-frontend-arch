'use client';

import { useState } from 'react';
import { cn } from '@jindc/ui/lib/utils';
import type { Section } from '@/lib/actions/section-actions';
import type { ContentTreeFolder } from '@/lib/actions/content-tree-actions';
import MainTopicSectionListItem from './MainTopicSectionListItem';
import MainTopicFolderListItem from './MainTopicFolderListItem';

interface SectionTreeItemProps {
  section: Section;
  folders: ContentTreeFolder[];
  isLast: boolean;
  isSelected: boolean;
  onSelect: (section: Section) => void;
  onAddFolder: (section: Section) => void;
  onEdit: (section: Section) => void;
  onDelete: (section: Section) => void;
  onFolderEdit?: (section: Section, folder: ContentTreeFolder) => void;
  onFolderDelete?: (section: Section, folder: ContentTreeFolder) => void;
}

export default function SectionTreeItem({
  section,
  folders,
  isLast,
  isSelected,
  onSelect,
  onAddFolder,
  onEdit,
  onDelete,
  onFolderEdit,
  onFolderDelete,
}: SectionTreeItemProps): React.ReactElement {
  const [isOpen, setIsOpen] = useState(true);
  const subUnitClass = [
    'relative',
    "before:content-[''] before:absolute before:top-0",
    'ltr:before:left-[-12px] rtl:before:right-[-12px]',
    'ltr:before:border-l-2 rtl:before:border-r-2 before:border-b-2 before:border-blue-100',
    'before:h-[25px] before:w-[12px]',
    'ltr:before:rounded-bl-md rtl:before:rounded-br-md',
  ].join(' ');

  const renderFolders = () => {
    if (!folders || folders.length === 0) {
      return null;
    }

    return (
      <div className="relative ltr:pl-12 rtl:pr-12 flex flex-col gap-4">
        {folders.map((folder, index) => {
          const isLastFolder = index === folders.length - 1;

          return (
            <div key={folder.id} className={cn('relative', subUnitClass)}>
              <span
                className={`absolute top-0 border-blue-100
                ltr:left-[-12px] rtl:right-[-12px]
                ltr:border-l-2 rtl:border-r-2 
                ${isLastFolder ? 'top-[-16px] h-[32px]' : 'top-[-16px] bottom-0'}`}
              />

              <MainTopicFolderListItem
                folder={folder}
                onEdit={() => onFolderEdit?.(section, folder)}
                onDelete={() => onFolderDelete?.(section, folder)}
              />
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="relative flex flex-col gap-4 ltr:pl-12 rtl:pr-12">
      <span
        className={cn(
          'absolute border-blue-100',
          'ltr:left-[36px] rtl:right-[36px]',
          'ltr:border-l-2 rtl:border-r-2',
          isLast ? 'top-[-32px] h-[32px]' : 'top-[-32px] bottom-0'
        )}
      />
      <div className={cn('flex items-start', subUnitClass)}>
        <MainTopicSectionListItem
          section={section}
          isOpen={isOpen}
          setIsOpen={setIsOpen}
          isActive={isSelected}
          onSelect={onSelect}
          onAddFolder={onAddFolder}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </div>
      {isOpen && renderFolders()}
    </div>
  );
}
