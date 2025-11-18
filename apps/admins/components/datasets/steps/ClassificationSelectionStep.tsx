import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Input } from '@jindc/ui/components/input';
import { Button } from '@jindc/ui/components/button';
import { cn } from '@jindc/ui/lib/utils';
import { Spinner } from '@jindc/ui/components/spinner';
import {
  FieldSet,
  FieldGroup,
  Field,
  FieldLabel,
  FieldContent,
  FieldDescription,
} from '@jindc/ui/components/field';
import { useDebounce } from '@/lib/hooks/useDebounce';
import { useContentNodeSearch } from '@/lib/hooks/topics/useContentNodeSearch';
import type { SearchContentNode } from '@/lib/types/search-content';
import type { AddDatasetDialogTranslations } from '../AddDatasetDialog';

interface SelectedClassificationMeta {
  id: string;
  label: string;
  parent?: {
    id: string;
    label: string;
    parent?: {
      id: string;
      label: string;
    } | null;
  } | null;
}

interface ClassificationSelectionStepProps {
  selectedDatasetName: string | null;
  selectedColumnsCount: number;
  selectedClassification: SelectedClassificationMeta | null;
  onToggleClassification?: (
    classificationId: string,
    meta: SelectedClassificationMeta
  ) => void;
  translations: AddDatasetDialogTranslations;
}

function resolveNodeTitle(node: SearchContentNode, language: string): string {
  const isArabic = language.startsWith('ar');
  const primary = isArabic ? node.title_ar : node.title_en;
  const fallback = isArabic ? node.title_en : node.title_ar;
  return primary || fallback || node.id;
}

function buildNodePath(
  node: SearchContentNode,
  language: string
): string | null {
  const segments: string[] = [];
  let current = node.parent;
  while (current) {
    segments.unshift(resolveNodeTitle(current, language));
    current = current.parent;
  }
  if (segments.length === 0) {
    return null;
  }
  return segments.join(' › ');
}

function buildParentMetaFromNode(
  node: SearchContentNode | null,
  language: string
): SelectedClassificationMeta['parent'] {
  if (!node) return null;
  return {
    id: node.id,
    label: resolveNodeTitle(node, language),
    parent: buildParentMetaFromNode(node.parent, language),
  };
}

export default function ClassificationSelectionStep({
  selectedDatasetName,
  selectedColumnsCount,
  selectedClassification,
  onToggleClassification,
  translations,
}: ClassificationSelectionStepProps): React.ReactElement {
  const { i18n } = useTranslation();
  const language = i18n.language ?? 'en';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedNode, setSelectedNode] = useState<SearchContentNode | null>(
    null
  );
  const debouncedSearch = useDebounce(searchTerm, 1000);
  const trimmedQuery = debouncedSearch.trim();

  const { data, isLoading, isFetching, error } = useContentNodeSearch({
    query: trimmedQuery,
    limit: 100,
    providers: ['content_nodes'],
    types: ['folder'],
    enabled: trimmedQuery.length > 0,
  });

  const results = useMemo(() => data?.results ?? [], [data?.results]);

  useEffect(() => {
    if (!selectedClassification) {
      setSelectedNode(null);
      return;
    }

    setSelectedNode((prev) => {
      if (prev && prev.id === selectedClassification.id) {
        return prev;
      }

      const matchedNode = results.find(
        (item) => item.id === selectedClassification.id
      );

      if (matchedNode) {
        return matchedNode;
      }

      const buildParentChain = (
        parentMeta: SelectedClassificationMeta['parent']
      ): SearchContentNode | null => {
        if (!parentMeta) {
          return null;
        }

        return {
          id: parentMeta.id,
          type: 'section',
          title_en: parentMeta.label,
          title_ar: parentMeta.label,
          description_en: '',
          description_ar: '',
          parent: buildParentChain(parentMeta.parent ?? null),
          rank: null,
        };
      };

      const fallbackNode: SearchContentNode = {
        id: selectedClassification.id,
        type: 'folder',
        title_en: selectedClassification.label,
        title_ar: selectedClassification.label,
        description_en: '',
        description_ar: '',
        parent: buildParentChain(selectedClassification.parent),
        rank: null,
      };

      return fallbackNode;
    });
  }, [results, selectedClassification]);

  const selectedNodeList = useMemo(
    () => (selectedNode ? [selectedNode] : []),
    [selectedNode]
  );

  const isQueryActive = trimmedQuery.length > 0;

  const combinedNodes = useMemo(() => {
    if (isQueryActive) {
      const map = new Map<string, SearchContentNode>();
      results.forEach((node) => {
        map.set(node.id, node);
      });
      if (selectedNode) {
        map.set(selectedNode.id, selectedNode);
      }
      return Array.from(map.values());
    }
    return selectedNodeList;
  }, [isQueryActive, results, selectedNode, selectedNodeList]);

  const sectionGroups = useMemo(() => {
    if (combinedNodes.length === 0) return [];

    const untitledSectionLabel =
      translations.classificationStep?.untitledSection ??
      (language.startsWith('ar') ? 'بدون قسم' : 'Other');

    const groups = new Map<
      string,
      { id: string; title: string; folders: SearchContentNode[] }
    >();

    combinedNodes.forEach((folder) => {
      const sectionNode = folder.parent;
      const sectionId = sectionNode?.id ?? '__ungrouped';
      const sectionTitle = sectionNode
        ? resolveNodeTitle(sectionNode, language)
        : untitledSectionLabel;

      if (!groups.has(sectionId)) {
        groups.set(sectionId, {
          id: sectionId,
          title: sectionTitle,
          folders: [],
        });
      }

      groups.get(sectionId)?.folders.push(folder);
    });

    return Array.from(groups.values());
  }, [
    combinedNodes,
    language,
    translations.classificationStep?.untitledSection,
  ]);

  const showPromptToSearch = !isQueryActive && selectedNodeList.length === 0;
  const hasGroups = sectionGroups.length > 0;

  const handleSelectFolder = (folder: SearchContentNode) => {
    const meta: SelectedClassificationMeta = {
      id: folder.id,
      label: resolveNodeTitle(folder, language),
      parent: buildParentMetaFromNode(folder.parent, language),
    };

    onToggleClassification?.(folder.id, meta);
    setSelectedNode(folder);
  };

  return (
    <FieldSet className="flex flex-col gap-4">
      {selectedDatasetName || selectedColumnsCount ? (
        <div className="flex items-start flex-col justify-start gap-3 rounded-[16px] border border-neutral-light-silver bg-neutral-white px-4 py-3 text-sm font-semibold text-brand-primary">
          {selectedDatasetName && (
            <div className="flex items-center justify-start gap-3">
              <span className="text-brand-primary">
                {translations.columnStep?.selectedTableLabel}
              </span>
              <span className="font-semibold text-brand-primary">
                {selectedDatasetName}
              </span>
            </div>
          )}
          {selectedColumnsCount && (
            <div className="flex items-center justify-start gap-3">
              <span>
                {translations?.classificationStep?.selectedColumnsLabel ?? ''}
              </span>
              <span className="font-semibold text-brand-primary">
                {selectedColumnsCount}
              </span>
            </div>
          )}
        </div>
      ) : null}

      <div className="relative">
        <Input
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder={
            translations.classificationStep?.searchPlaceholder ??
            translations.searchPlaceholder
          }
          className="h-12 rounded-[12px] border-neutral-light-silver bg-neutral-white pr-10 text-neutral-rich-black"
        />
        <Search className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-dark-neutral" />
        {searchTerm && (
          <Button
            variant="link"
            onClick={() => setSearchTerm('')}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-brand-primary underline"
          >
            {translations.clearSearch}
          </Button>
        )}
      </div>

      <div className="relative rounded-[16px] border border-neutral-light-silver bg-neutral-white">
        <div className="max-h-[320px] overflow-y-auto p-4">
          {!hasGroups && showPromptToSearch ? (
            <div className="flex items-center justify-center text-sm text-neutral-dark-neutral">
              {translations.classificationStep?.startTyping ??
                translations.searchPlaceholder}
            </div>
          ) : isLoading ? (
            <div className="flex min-h-[120px] items-center justify-center">
              <Spinner className="size-8 text-brand-primary" />
            </div>
          ) : error ? (
            <div className="rounded-[12px] border border-feedback-error bg-feedback-error/10 px-4 py-6 text-center text-sm text-feedback-error">
              {error.message}
            </div>
          ) : !hasGroups ? (
            <div className="rounded-[12px] border border-neutral-light-silver bg-neutral-white px-4 py-6 text-center text-sm text-neutral-dark-neutral">
              {translations.classificationStep?.noResults}
            </div>
          ) : (
            <FieldGroup
              data-slot="checkbox-group"
              className="flex flex-col gap-6"
            >
              {sectionGroups.map((group) => (
                <div key={group.id} className="flex flex-col gap-3">
                  <div className="relative flex items-center justify-between rounded-[16px] border border-neutral-light-silver bg-neutral-light-grey px-4 py-2 text-sm font-semibold text-neutral-dark-neutral">
                    <span>{group.title}</span>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {group.folders.map((folder) => {
                      const isSelected =
                        selectedClassification?.id === folder.id;
                      const checkboxId = `classification-${folder.id}`;
                      const title = resolveNodeTitle(folder, language);
                      const path = buildNodePath(folder, language);

                      return (
                        <Field key={folder.id} className="w-full sm:w-auto">
                          <FieldLabel htmlFor={checkboxId} className="w-full">
                            <input
                              id={checkboxId}
                              type="radio"
                              name="classification-selection"
                              checked={isSelected}
                              onChange={() => handleSelectFolder(folder)}
                              className="peer sr-only"
                            />
                            <span
                              className={cn(
                                'flex h-[64px] min-w-[180px] flex-col justify-center gap-1 rounded-[16px] border px-6 py-3 text-sm font-semibold transition-colors shadow-sm',
                                'border-neutral-light-silver bg-neutral-white text-brand-primary hover:border-brand-primary hover:bg-blue-50',
                                'peer-checked:border-brand-primary peer-checked:bg-blue-100 peer-checked:text-brand-primary',
                                'peer-focus-visible:ring-2 peer-focus-visible:ring-brand-primary peer-focus-visible:ring-offset-2'
                              )}
                            >
                              <FieldContent className="gap-1">
                                <span className="text-base font-semibold">
                                  {title}
                                </span>
                                {path ? (
                                  <FieldDescription className="text-xs text-neutral-dark-neutral">
                                    {path}
                                  </FieldDescription>
                                ) : null}
                              </FieldContent>
                            </span>
                          </FieldLabel>
                        </Field>
                      );
                    })}
                  </div>
                </div>
              ))}
            </FieldGroup>
          )}
        </div>

        {isFetching && !isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center rounded-[16px] bg-neutral-white/60">
            <Spinner className="size-6 text-brand-primary" />
          </div>
        ) : null}
      </div>
    </FieldSet>
  );
}
