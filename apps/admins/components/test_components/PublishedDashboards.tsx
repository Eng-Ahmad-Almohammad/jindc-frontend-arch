'use client';

import { useState } from 'react';
import Image from 'next/image';
import { usePublishedDashboards } from '../../lib/hooks/use-published-dashboards';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@jindc/ui/components/card';
import { Badge } from '@jindc/ui/components/badge';
import { Button } from '@jindc/ui/components/button';
import { Input } from '@jindc/ui/components/input';
import {
  Search,
  Calendar,
  ExternalLink,
  Eye,
  Globe,
  BarChart3,
} from 'lucide-react';
export default function PublishedDashboards() {
  const {
    data: dashboards,
    isLoading,
    error,
    refetch,
  } = usePublishedDashboards();
  const [searchTerm, setSearchTerm] = useState('');

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredDashboards =
    dashboards?.filter((dashboard) =>
      dashboard.title.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="aspect-video bg-gray-200 rounded-t-lg"></div>
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="pt-6">
          <div className="text-center">
            <p className="text-red-600 mb-4">
              Failed to load published dashboards
            </p>
            <Button onClick={() => refetch()} variant="outline">
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!dashboards || dashboards.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <Globe className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">
              No Published Dashboards
            </h3>
            <p className="text-gray-500 mb-6">
              There are no published dashboards available at the moment.
            </p>
            <Button variant="outline">
              <BarChart3 className="h-4 w-4 mr-2" />
              View Superset
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Published Dashboards
          </h1>
          <p className="text-gray-600 mt-1">
            Manage and view all published dashboards from your Superset instance
          </p>
        </div>

        {/* Search and Stats */}
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search dashboards..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <div className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            {filteredDashboards.length} dashboard
            {filteredDashboards.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* Dashboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDashboards.map((dashboard) => (
          <Card
            key={dashboard.id}
            className="group hover:shadow-lg transition-all duration-200 overflow-hidden"
          >
            {/* Thumbnail */}
            <div className="aspect-video bg-gradient-to-br from-blue-50 to-indigo-100 relative overflow-hidden">
              {dashboard.thumbnail_url ? (
                <Image
                  src={`${process.env.NEXT_PUBLIC_BASE_SUPERSET_API}${dashboard.thumbnail_url}`}
                  alt={dashboard.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    target.nextElementSibling?.classList.remove('hidden');
                  }}
                />
              ) : null}
              <div
                className={`absolute inset-0 flex items-center justify-center ${dashboard.thumbnail_url ? 'hidden' : ''}`}
              >
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 text-blue-400 mx-auto mb-2" />
                  <p className="text-xs text-blue-500 font-medium">
                    Dashboard Preview
                  </p>
                </div>
              </div>
              <div className="absolute top-3 right-3">
                <Badge
                  variant={dashboard.is_active ? 'default' : 'secondary'}
                  className="text-xs font-medium shadow-sm"
                >
                  {dashboard.is_active ? 'Live' : 'Inactive'}
                </Badge>
              </div>
            </div>

            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-bold line-clamp-2 group-hover:text-blue-600 transition-colors">
                {dashboard.title}
              </CardTitle>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Calendar className="h-4 w-4" />
                <span>Published {formatDate(dashboard.created_at)}</span>
              </div>
            </CardHeader>

            <CardContent className="pt-0 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-2 rounded">
                  <Globe className="h-4 w-4 text-blue-500" />
                  <span className="font-mono text-xs truncate">
                    UUID: {dashboard.uuid}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-2 rounded">
                  <ExternalLink className="h-4 w-4 text-green-500" />
                  <span className="font-mono text-xs truncate">
                    Embed: {dashboard.embed_uuid.slice(0, 12)}...
                  </span>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                  onClick={() =>
                    window.open(
                      `${process.env.NEXT_PUBLIC_BASE_SUPERSET_API}${dashboard.url}`,
                      '_blank'
                    )
                  }
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Open Dashboard
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    navigator.clipboard.writeText(dashboard.embed_uuid)
                  }
                  title="Copy Embed UUID"
                  className="hover:bg-gray-50"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredDashboards.length === 0 && searchTerm && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Search className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No dashboards found
              </h3>
              <p className="text-gray-500">Try adjusting your search terms.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
