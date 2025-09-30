'use client';
import * as React from 'react';

import { DataTable } from '@/components/DataTable';
import { CellContext, ColumnDef } from '@tanstack/react-table';
import { PlusIcon, SearchIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@jindc/ui/components/dialog';
import { Button } from '@jindc/ui/components/button';
import { Input } from '@jindc/ui/components/input';
import { AddDashboardModal } from '@/components/AddDashboardModal';
export type DataItem = {
  id: string;
  name: string;
  link: string;
  description: string;
  active: boolean;
};

// Sample data
const sampleData: DataItem[] = [
  {
    id: '1',
    name: 'Unicode Test',
    link: 'https://example.com/unicode-test',
    description: 'Testing Unicode characters and symbols',
    active: true,
  },
  {
    id: '2',
    name: 'Featured Charts',
    link: 'https://example.com/featured-charts',
    description: 'Collection of featured data visualizations',
    active: true,
  },
  {
    id: '3',
    name: 'Video Game Sales',
    link: 'https://example.com/video-game-sales',
    description: 'Analysis of video game sales data',
    active: false,
  },
  {
    id: '4',
    name: 'Sales Dashboard',
    link: 'https://example.com/sales-dashboard',
    description: 'Comprehensive sales performance metrics',
    active: true,
  },
  {
    id: '5',
    name: 'FCC New Coder Survey 2018',
    link: 'https://example.com/fcc-survey',
    description: 'Free Code Camp developer survey results',
    active: true,
  },
  {
    id: '6',
    name: 'Slack Dashboard',
    link: 'https://example.com/slack-dashboard',
    description: 'Team communication and productivity metrics',
    active: false,
  },
  {
    id: '7',
    name: 'COVID Vaccine Dashboard',
    link: 'https://example.com/covid-vaccine',
    description: 'Global COVID-19 vaccination tracking',
    active: true,
  },
  {
    id: '8',
    name: 'deck.gl Demo',
    link: 'https://example.com/deckgl-demo',
    description: 'Interactive data visualization examples',
    active: true,
  },
  {
    id: '9',
    name: 'Misc Charts',
    link: 'https://example.com/misc-charts',
    description: 'Various chart types and examples',
    active: false,
  },
  {
    id: '10',
    name: 'USA Births Names',
    link: 'https://example.com/usa-births',
    description: 'US baby name statistics and trends',
    active: true,
  },
  {
    id: '11',
    name: "World Bank's Data",
    link: 'https://example.com/world-bank',
    description: 'Global economic and development indicators',
    active: true,
  },
];

export default function Home() {
  const { t } = useTranslation('common');
  const [globalFilter, setGlobalFilter] = React.useState('');

  const columns: ColumnDef<DataItem>[] = [
    { accessorKey: 'name', header: t('Name') },
    { accessorKey: 'link', header: t('Link') },
    { accessorKey: 'description', header: t('Description') },
    {
      accessorKey: 'active',
      header: t('Status'),
      cell: (ctx: CellContext<DataItem, unknown>) =>
        ctx.row.original.active ? 'Active' : 'Not Active',
    },
    {
      accessorKey: 'action',
      header: t('Action'),
      cell: (ctx: CellContext<DataItem, unknown>) => (
        <Dialog>
          <DialogTrigger asChild>
            <Button>{t('Edit')}</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('Edit')}</DialogTitle>
            </DialogHeader>
            <AddDashboardModal data={ctx.row.original} />
            <DialogClose asChild>
              <Button>{t('Close')}</Button>
            </DialogClose>
          </DialogContent>
        </Dialog>
      ),
    },
  ];
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px]  min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <main className="flex flex-col gap-[32px] row-start-2 sm:items-start">
        <h1 className="text-4xl font-bold text-center sm:text-left">
          {t('Dashboards')}
        </h1>
        {/* Header */}
        <div className="flex w-full items-center justify-between mb-6">
          <div className="flex items-center w-[20rem]">
            <div className="relative w-full">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-5 text-gray-400" />
              <Input
                placeholder={t('Search')}
                value={globalFilter ?? ''}
                onChange={(event) =>
                  setGlobalFilter(String(event.target.value))
                }
                className="pl-10 w-full"
              />
            </div>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-black hover:bg-blue-700">
                <PlusIcon className="h-4 w-4 mr-2" /> {t('Add Dashboard')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('Add Dashboard')}</DialogTitle>
              </DialogHeader>
              <AddDashboardModal />
              <DialogClose asChild>
                <Button>{t('Close')}</Button>
              </DialogClose>
            </DialogContent>
          </Dialog>
          {/* <Button className="bg-blue-600 hover:bg-blue-700">
            <PlusIcon className="h-4 w-4 mr-2" /> {t('Add Dashboard')}
          </Button> */}
        </div>
        <DataTable data={sampleData} columns={columns} />
      </main>
    </div>
  );
}
