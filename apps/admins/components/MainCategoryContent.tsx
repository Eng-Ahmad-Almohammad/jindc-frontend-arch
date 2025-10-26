'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@jindc/ui/components/card';
import { Button } from '@jindc/ui/components/button';
import { Badge } from '@jindc/ui/components/badge';
import { Folder, Plus, Edit, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCategories } from '@/lib/hooks/useCategories';
import type { Category } from '@/lib/types/category';

export default function MainCategoryContent() {
  const router = useRouter();
  const { data, isLoading, isError, error } = useCategories();
  const handleViewItems = (categoryId: number) => {
    router.push(`/category/${categoryId}`);
  };
  const categories: Category[] = data ?? [];

  if (isLoading) {
    return (
      <div className="space-y-8">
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
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-8">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-red-700">
              Failed to load categories
            </h2>
            <span className="text-sm text-gray-500">{String(error)}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Categories Section */}
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Categories</h2>
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add Category
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => (
            <Card
              key={category.id}
              className="hover:shadow-lg transition-shadow"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Folder className="h-5 w-5 text-blue-600" />
                    {category.name}
                  </CardTitle>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-sm mb-3">
                  {category.description}
                </p>
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">{category.count} items</Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewItems(category.id)}
                  >
                    View Items
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
