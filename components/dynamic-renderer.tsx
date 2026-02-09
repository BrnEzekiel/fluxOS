'use client';
import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react'; // Import Loader2 for spinner
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import dynamic from 'next/dynamic';
import { cn } from '@/lib/utils'; // Import cn
import { KanbanBoard } from '@/components/kanban-board';
import { Calendar } from '@/components/calendar';
import { RichTextEditor } from '@/components/rich-text-editor';
import {
  DynamicCard,
  DynamicTable,
  DynamicInputForm,
  DynamicChart,
  DynamicMap,
  DynamicFetchData,
  DynamicKanbanBoard,
  DynamicCalendar,
  DynamicRichTextEditor,
  DynamicComponent,
} from '@/lib/schemas';

const MapWidget = dynamic(() => import('@/components/map-widget'), {
  ssr: false,
  loading: () => <p>Loading Map...</p>,
});

interface DynamicRendererProps {
  components: DynamicComponent[];
  layoutClassName?: string;
}

export const DynamicRenderer: React.FC<DynamicRendererProps> = ({ components, layoutClassName }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1, // Stagger children by 100ms
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.95, y: -20 },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="hidden"
      layout
      className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-4 auto-rows-min", layoutClassName)}
    >
      <AnimatePresence mode="popLayout">
      {components.map((component) => {
        const renderComponent = () => {
          switch (component.type) {
            case 'Card':
              const card = component as DynamicCard;
              return (
                <Card className="w-full h-full flex flex-col hover:shadow-xl hover:scale-[1.01] transition-all duration-200" aria-label={card.ariaLabel}>
                  <CardHeader>
                    <CardTitle className="text-xl font-semibold">{card.title}</CardTitle>
                    {card.description && <CardDescription>{card.description}</CardDescription>}
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <p>{card.content}</p>
                  </CardContent>
                  {card.footer && (
                    <CardFooter>
                      <p className="text-sm text-muted-foreground">{card.footer}</p>
                    </CardFooter>
                  )}
                </Card>
              );
            case 'Table':
              const table = component as DynamicTable;
              return (
                <Card key={table.id} className="w-full col-span-full h-full" aria-label={table.ariaLabel}>
                  <CardHeader>
                    {table.title && <CardTitle>{table.title}</CardTitle>}
                    {table.description && <CardDescription>{table.description}</CardDescription>}
                  </CardHeader>
                  <CardContent>
                    {table.rows && table.rows.length > 0 ? (
                      <Table>
                        {table.title && <TableCaption>{table.title}</TableCaption>}
                        <TableHeader>
                          <TableRow>
                            {table.headers.map((header, index) => (
                              <TableHead key={index}>{header}</TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {table.rows.map((row, rowIndex) => (
                            <TableRow key={rowIndex}>
                              {row.map((cell, cellIndex) => (
                                <TableCell key={cellIndex}>{cell}</TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <div className="flex items-center justify-center h-48 bg-muted rounded-md text-muted-foreground">
                        No data available for this table.
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            case 'InputForm':
              const form = component as DynamicInputForm;
              return (
                <Card className="w-full col-span-full h-full" aria-label={form.ariaLabel}>
                  <CardHeader>
                    <CardTitle>{form.title}</CardTitle>
                    {form.description && <CardDescription>{form.description}</CardDescription>}
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                      {form.fields.map((field) => (
                        <div key={field.id}>
                          <label htmlFor={field.id} className="block text-sm font-medium text-foreground">
                            {field.label}
                          </label>
                          <Input
                            id={field.id}
                            type={field.type}
                            placeholder={field.placeholder}
                            defaultValue={field.defaultValue}
                            className="mt-1 block w-full"
                          />
                        </div>
                      ))}
                      <Button type="submit">{form.submitButtonText || 'Submit'}</Button>
                    </form>
                  </CardContent>
                </Card>
              );
            case 'Chart':
              const chart = component as DynamicChart;
              return (
                <Card className="w-full col-span-full h-full" aria-label={chart.ariaLabel}>
                  <CardHeader>
                    <CardTitle>{chart.title}</CardTitle>
                    {chart.description && <CardDescription>{chart.description}</CardDescription>}
                  </CardHeader>
                  <CardContent>
                    {chart.data && chart.data.length > 0 ? (
                      <ResponsiveContainer width="100%" height={300}>
                        {chart.chartType === 'line' ? (
                          <LineChart
                            data={chart.data}
                            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey={chart.dataKey} />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey={chart.valueKey} stroke="#8884d8" activeDot={{ r: 8 }} />
                          </LineChart>
                        ) : (
                          <BarChart
                            data={chart.data}
                            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey={chart.dataKey} />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey={chart.valueKey} fill="#82ca9d" />
                          </BarChart>
                        )}
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex items-center justify-center h-48 bg-muted rounded-md text-muted-foreground">
                        No data available for this chart.
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            case 'Map':
              const map = component as DynamicMap;
              return (
                <Card className="w-full col-span-full h-[400px]" aria-label={map.ariaLabel}>
                   <CardHeader>
                    <CardTitle>{map.title}</CardTitle>
                    {map.description && <CardDescription>{map.description}</CardDescription>}
                  </CardHeader>
                  <CardContent className="h-full min-h-[300px] p-0 overflow-hidden rounded-b-lg">
                    <MapWidget center={map.center} zoom={map.zoom} markers={map.markers} />
                  </CardContent>
                </Card>
              );
            case 'FetchData':
                const fetchData = component as DynamicFetchData;
                return (
                    <Card className="w-full h-full flex items-center justify-center" aria-label={fetchData.ariaLabel}>
                        <CardContent className="flex flex-col items-center justify-center p-6">
                            <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
                            <CardTitle className="text-lg">{fetchData.description || `Fetching ${fetchData.functionName} data...`}</CardTitle>
                            {fetchData.args && (
                                <CardDescription className="text-sm text-muted-foreground">
                                    Args: {JSON.stringify(fetchData.args)}
                                </CardDescription>
                            )}
                        </CardContent>
                    </Card>
                );
            case 'KanbanBoard':
                const kanbanBoard = component as DynamicKanbanBoard;
                return <KanbanBoard key={kanbanBoard.id} board={kanbanBoard} />;
            case 'Calendar':
                const calendar = component as DynamicCalendar;
                return <Calendar key={calendar.id} calendar={calendar} />;
            case 'RichTextEditor':
                const richTextEditor = component as DynamicRichTextEditor;
                return <RichTextEditor key={richTextEditor.id} editor={richTextEditor} />;
            default:
              return <div key={(component as any).id || Math.random().toString()}>Unknown component type: {(component as any).type}</div>;
          }
        };

        return (
          <motion.div
            key={component.id}
            layoutId={component.id}
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className={
              cn(
                "w-full h-full",
                component.type === 'Table' || component.type === 'Chart' || component.type === 'Map' || component.type === 'InputForm' || component.type === 'KanbanBoard' || component.type === 'Calendar'
                  ? "col-span-full"
                  : ""
              )
            }
          >
            {renderComponent()}
          </motion.div>
        );
      })}
      </AnimatePresence>
    </motion.div>
  );
};
