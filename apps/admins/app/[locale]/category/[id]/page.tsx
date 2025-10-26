'use client';
import React, { useMemo, useRef, useState } from 'react';
import { Tree } from 'react-arborist';
import { useCategoryContents } from '@/lib/hooks/useCategoryContents';
import type { CategoryNode } from '@/lib/types/category';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@jindc/ui/components/dialog';
import { Input } from '@jindc/ui/components/input';
import { Button } from '@jindc/ui/components/button';
import { Textarea } from '@jindc/ui/components/textarea';
import { useCategoryTree } from '@/lib/hooks/useCategoryTree';
import { ChevronDown, Folder, FolderPlus } from 'lucide-react';
import { FilePlus2 } from 'lucide-react';
import AddFileDialog from '../dialogs/Dialogs';
import { Label } from '@jindc/ui/components/label';
import { useCreateCategory } from '@/lib/hooks/useCategoryChildren';
import { ChevronRight } from 'lucide-react';

interface CategoryPageProps {
  params: Promise<{
    id: string;
    locale: string;
  }>;
}

export default function CategoryPage({ params }: CategoryPageProps) {
  const { id } = React.use(params);
  const { data, isLoading, isError, error } = useCategoryTree(id);
  const [subCategoryId, setSubCategoryId] = useState(id);
  const [isAddFolderOpen, setIsAddFolderOpen] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const { mutateAsync: createCategory, isPending: isCreating } =
    useCreateCategory();
  const {
    data: subData,
    isLoading: isSubLoading,
    isError: isSubError,
    error: subError,
  } = useCategoryContents(subCategoryId);
  console.log(data);
  const getIcon = (nodeOrItem: any) => {
    const isOpen = nodeOrItem?.isOpen;
    if (!isOpen) {
      return (
        <div className="flex items-center gap-2">
          <div className="w-4 h-4">
            {nodeOrItem?.data?.counts?.total > 0 && <ChevronRight size={16} />}
          </div>
          {nodeOrItem?.data?.type === 'folder'
            ? '📂'
            : nodeOrItem?.data?.type === 'dataset'
              ? '📄'
              : nodeOrItem?.data?.type === 'dashboard'
                ? '📊'
                : ''}
        </div>
      );
    } else {
      return (
        <div className="flex items-center gap-2">
          <div className="w-4 h-4">
            {nodeOrItem?.data?.counts?.total > 0 && <ChevronDown size={16} />}
          </div>
          {nodeOrItem?.data?.type === 'folder'
            ? '📂'
            : nodeOrItem?.data?.type === 'dataset'
              ? '📄'
              : nodeOrItem?.data?.type === 'dashboard'
                ? '📊'
                : ''}
        </div>
      );
    }
    const type = nodeOrItem?.data?.type ?? nodeOrItem?.type;
    switch (type) {
      case 'folder':
        return '📂';
      case 'dataset':
        return '📄';
      case 'dashboard':
        return '📊';
      default:
        return '';
    }
  };
  const handleFolderClick = (nodeOrItem: any, id: string) => {
    if (nodeOrItem?.data?.type === 'folder') {
      setSubCategoryId(id);
    }
  };
  const handleGoToParent = () => {
    const crumbs = (subData as any)?.breadcrumbs ?? [];
    if (Array.isArray(crumbs) && crumbs.length >= 2) {
      const parentId = crumbs[crumbs.length - 2]?.id;
      if (parentId) setSubCategoryId(parentId as string);
      return;
    }
    const parentFallback = (subData as any)?.category?.parent;
    if (parentFallback) setSubCategoryId(parentFallback as string);
  };
  const handleAddFolder = async () => {
    const name = nameRef.current?.value?.trim() ?? '';
    const description = descriptionRef.current?.value?.trim() ?? '';
    if (!name) return;
    try {
      await createCategory({
        name,
        description: description || undefined,
        parent: String(subCategoryId),
      });
      if (nameRef.current) nameRef.current.value = '';
      if (descriptionRef.current) descriptionRef.current.value = '';
      setIsAddFolderOpen(false);
    } catch (_e) {
      // keep dialog open on error
    }
  };
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-9xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className=" rounded-lg ">
          <div className="flex justify-between px-3 items-center">
            <h1 className="text-2xl px-6 font-bold text-gray-900 mb-4">
              Category Details
            </h1>
            <div className="flex gap-2">
              <Dialog open={isAddFolderOpen} onOpenChange={setIsAddFolderOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <FolderPlus size={16} />
                    Add Folder
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Folder</DialogTitle>
                  </DialogHeader>

                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1">
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        name="name"
                        placeholder="Name"
                        type="text"
                        ref={nameRef}
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        name="description"
                        placeholder="Description"
                        ref={descriptionRef}
                      />
                    </div>
                  </div>
                  <Button
                    variant="default"
                    onClick={handleAddFolder}
                    disabled={isCreating}
                  >
                    Add
                  </Button>
                  <DialogClose asChild>
                    <Button variant="outline">Close</Button>
                  </DialogClose>
                </DialogContent>
              </Dialog>
              <AddFileDialog
                categoryId={String(subCategoryId)}
                categoryName={(subData as any)?.category?.name ?? ''}
              />
            </div>
          </div>
          <div className="flex gap-4">
            <div className="bg-white shadow p-6 rounded-lg w-1/3">
              {isLoading ? (
                <div className="space-y-2">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-8 bg-gray-100 rounded animate-pulse"
                    />
                  ))}
                </div>
              ) : isError ? (
                <div className="text-sm text-red-600">
                  Failed to load children: {String(error)}
                </div>
              ) : (
                <Tree
                  key={id}
                  data={data?.items as CategoryNode[]}
                  openByDefault={false}
                  childrenAccessor="items"
                  rowHeight={40}
                  selectionFollowsFocus={true}
                >
                  {({ node, style }) => (
                    <div
                      style={{
                        ...style,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        // Indent children relative to their depth in the tree
                        paddingLeft: `${12 + node.level * 16}px`,
                        borderRadius: '6px',
                        margin: '2px 0',
                        backgroundColor: node.isSelected
                          ? '#dbeafe'
                          : 'transparent',
                        transition: 'background-color 0.2s',
                      }}
                      className="hover:bg-blue-50"
                    >
                      {/* أيقونة الملف أو المجلد */}
                      <span
                        onClick={() => {
                          node.toggle();
                          handleFolderClick(node, node.data?.id as string);
                        }}
                        className="flex items-center gap-2  py-1 cursor-pointer hover:text-blue-600 transition-colors"
                      >
                        <span className="text-lg">{getIcon(node)}</span>
                        <span className="font-medium text-gray-900">
                          {node.data.name}
                        </span>
                      </span>

                      {/* زر إضافة عقدة فرعية */}
                      {/* {node.data?.type === 'folder' && (
                        <div className="flex items-center gap-2 p-1">
                          <Dialog>
                            <DialogTrigger asChild>
                              <button>
                                <FolderPlus size={16} />
                              </button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Add Folder</DialogTitle>
                              </DialogHeader>

                              <div className="flex flex-col gap-3">
                                <div className="flex flex-col gap-1">
                                  <Label htmlFor="name">Name</Label>
                                  <Input
                                    id="name"
                                    name="name"
                                    placeholder="Name"
                                    type="text"
                                  />
                                </div>
                                <div className="flex flex-col gap-2">
                                  <Label htmlFor="description">
                                    Description
                                  </Label>
                                  <Textarea
                                    id="description"
                                    name="description"
                                    placeholder="Description"
                                  />
                                </div>
                              </div>
                              <Button
                                variant="default"
                                onClick={handleAddFolder}
                              >
                                Add
                              </Button>
                              <DialogClose asChild>
                                <Button variant="outline">Close</Button>
                              </DialogClose>
                            </DialogContent>
                          </Dialog>
                          <Dialog>
                            <DialogTrigger asChild>
                              <button className="cursor-pointer">
                                <FilePlus2 size={16} />
                              </button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Add Subfolder</DialogTitle>
                              </DialogHeader>

                              <div className="flex flex-col gap-3">
                                <div className="flex flex-col gap-1">
                                  <label htmlFor="name">Name</label>
                                  <Input id="name" placeholder="Name" />
                                </div>
                                <div className="flex flex-col gap-2">
                                  <label htmlFor="description">
                                    Description
                                  </label>
                                  <Textarea
                                    id="description"
                                    placeholder="Description"
                                  />
                                </div>
                              </div>
                              <DialogClose asChild>
                                <Button variant="outline">Close</Button>
                              </DialogClose>
                            </DialogContent>
                          </Dialog>
                        </div>
                      )} */}
                    </div>
                  )}
                </Tree>
              )}
            </div>
            <div className="bg-white shadow rounded-lg w-full">
              <div className="p-6">
                <div className="bg-gray-50 rounded-lg p-4 min-h-[400px]">
                  {subData?.items ? (
                    <div className="space-y-2">
                      {/* Parent directory link */}
                      <div
                        onClick={handleGoToParent}
                        className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer"
                      >
                        <span className="text-lg">📁</span>
                        <span className="font-medium text-gray-900">..</span>
                        <span className="text-sm text-gray-500 ml-auto">
                          Parent Directory
                        </span>
                      </div>

                      {/* Folder contents */}
                      {(subData?.items || []).map((item: any) => (
                        <div
                          key={item.id}
                          onClick={() => {
                            if (item.type === 'folder') {
                              handleFolderClick(item, item.id as string);
                              setSubCategoryId(item.id as string);
                            }
                          }}
                          className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer"
                        >
                          <span className="text-lg">
                            {item.type === 'folder'
                              ? '📂'
                              : item.type === 'dataset'
                                ? '📄'
                                : '📊'}
                          </span>
                          <span className="font-medium text-gray-900">
                            {item.name}
                          </span>
                          <span className="text-sm text-gray-500 ml-auto">
                            {item.type === 'folder'
                              ? `${item?.metadata?.descendants_count?.folders ?? 0} subfolders`
                              : item.type}
                          </span>
                          <span className="text-sm text-gray-500 ml-4">
                            {item.updated_at}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-500">
                      <div className="text-center">
                        <div className="text-4xl mb-4">📁</div>
                        <p className="text-lg font-medium">
                          No folder selected
                        </p>
                        <p className="text-sm">
                          Click on a folder in the tree to view its contents
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
