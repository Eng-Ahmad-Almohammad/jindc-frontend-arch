'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@jindc/ui/components/card';
import { Button } from '@jindc/ui/components/button';
import { Badge } from '@jindc/ui/components/badge';
import { Folder } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCategories } from '@/lib/hooks/useCategories';
import type { Category } from '@/lib/types/category';

export default function CategoryCards() {
  const router = useRouter();
  const { data, isLoading, isError, error } = useCategories();

  const handleViewCategory = (categoryId: number) => {
    router.push(`/test_folders/category/${categoryId}`);
  };

  const categories: Category[] = data ?? [];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Categories</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Card key={idx} className="animate-pulse">
              <CardHeader className="pb-3">
                <div className="h-5 w-44 bg-gray-200 rounded" />
              </CardHeader>
              <CardContent>
                <div className="h-4 w-full bg-gray-200 rounded mb-3" />
                <div className="flex items-center justify-between">
                  <div className="h-6 w-24 bg-gray-200 rounded" />
                  <div className="h-8 w-24 bg-gray-200 rounded" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-red-700">
            Failed to load categories
          </h2>
          <span className="text-sm text-gray-500">{String(error)}</span>
        </div>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Categories</h2>
        </div>
        <div className="text-center py-12">
          <div className="text-4xl mb-4">📁</div>
          <p className="text-lg font-medium text-gray-500">
            No categories available
          </p>
          <p className="text-sm text-gray-400">
            Categories will appear here when they are created
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Categories</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => (
          <Card
            key={category.id}
            className="hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => handleViewCategory(category.id)}
          >
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Folder className="h-5 w-5 text-blue-600" />
                {category.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-sm mb-3">
                {category.description || 'No description available'}
              </p>
              <div className="flex items-center justify-between">
                <Badge variant="secondary">{category.count || 0} items</Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleViewCategory(category.id);
                  }}
                >
                  View Items
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
