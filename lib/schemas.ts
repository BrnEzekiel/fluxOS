import { z } from 'zod';

// Define the interfaces for the dynamic components
export interface DynamicCard {
  type: 'Card';
  id: string;
  title: string;
  content: string;
  description?: string;
  footer?: string;
  ariaLabel?: string;
}

export const DynamicCardSchema = z.object({
  type: z.literal('Card'),
  id: z.string(),
  title: z.string(),
  content: z.union([z.string(), z.any()]).transform((val) => {
    if (typeof val === 'string') return val;
    return JSON.stringify(val, null, 2);
  }),
  description: z.string().optional(),
  footer: z.string().optional(),
  ariaLabel: z.string().optional(),
});

export interface DynamicTable {
  type: 'Table';
  id: string;
  headers: string[];
  rows: string[][];
  title?: string;
  description?: string;
  ariaLabel?: string;
}

export const DynamicTableSchema = z.object({
  type: z.literal('Table'),
  id: z.string(),
  headers: z.array(z.string()),
  rows: z.array(z.array(z.string())),
  title: z.string().optional(),
  description: z.string().optional(),
  ariaLabel: z.string().optional(),
});

export interface DynamicInputForm {
  type: 'InputForm';
  id: string;
  title: string;
  fields: {
    id: string;
    label: string;
    type: 'text' | 'number' | 'email' | 'password' | 'textarea' | 'select' | 'checkbox' | 'date';
    placeholder?: string;
    defaultValue?: string;
    options?: string[];
  }[];
  submitButtonText?: string;
  description?: string;
  ariaLabel?: string;
}

export const DynamicInputFormSchema = z.object({
  type: z.literal('InputForm'),
  id: z.string(),
  title: z.string(),
  fields: z.array(z.object({
    id: z.string(),
    label: z.string(),
    type: z.union([
      z.literal('text'), 
      z.literal('number'), 
      z.literal('email'), 
      z.literal('password'),
      z.literal('textarea'),
      z.literal('select'),
      z.literal('checkbox'),
      z.literal('date')
    ]),
    placeholder: z.string().optional(),
    defaultValue: z.string().optional(),
    options: z.array(z.string()).optional(), // For select inputs
  })),
  submitButtonText: z.string().optional(),
  description: z.string().optional(),
  ariaLabel: z.string().optional(),
});

export interface DynamicChart {
  type: 'Chart';
  id: string;
  title: string;
  chartType: 'line' | 'bar'; // Extend as needed (e.g., 'pie', 'area')
  data: Record<string, any>[]; // Array of objects, e.g., [{ name: 'Jan', value: 10 }]
  dataKey: string; // The key for the x-axis or category
  valueKey: string; // The key for the y-axis or value
  description?: string;
  ariaLabel?: string;
}

export const DynamicChartSchema = z.object({
  type: z.literal('Chart'),
  id: z.string(),
  title: z.string(),
  chartType: z.union([z.literal('line'), z.literal('bar')]),
  data: z.array(z.record(z.string(), z.any())),
  dataKey: z.string(),
  valueKey: z.string(),
  description: z.string().optional(),
  ariaLabel: z.string().optional(),
});

export interface DynamicMap {
  type: 'Map';
  id: string;
  title: string;
  center: [number, number]; // [lat, lng]
  zoom: number;
  markers?: { position: [number, number]; popupText: string }[];
  description?: string;
  ariaLabel?: string;
}

export const DynamicMapSchema = z.object({
  type: z.literal('Map'),
  id: z.string(),
  title: z.string(),
  center: z.tuple([z.number(), z.number()]),
  zoom: z.number(),
  markers: z.array(z.object({ position: z.tuple([z.number(), z.number()]), popupText: z.string() })).optional(),
  description: z.string().optional(),
  ariaLabel: z.string().optional(),
});

export interface DynamicFetchData {
  type: 'FetchData';
  id: string;
  functionName: string;
  args: Record<string, any>;
  description?: string;
  ariaLabel?: string;
}

export const DynamicFetchDataSchema = z.object({
  type: z.literal('FetchData'),
  id: z.string(),
  functionName: z.union([z.literal('get_weather'), z.literal('get_stock_price')]),
  args: z.record(z.string(), z.any()),
  description: z.string().optional(),
  ariaLabel: z.string().optional(),
});

export interface DynamicKanbanBoard {
  type: 'KanbanBoard';
  id: string;
  title: string;
  columns: {
    id: string;
    title: string;
    tasks: {
      id: string;
      title: string;
      description?: string;
      assignee?: string;
    }[];
  }[];
  description?: string;
  ariaLabel?: string;
}

export const DynamicKanbanBoardSchema = z.object({
  type: z.literal('KanbanBoard'),
  id: z.string(),
  title: z.string(),
  columns: z.array(z.object({
    id: z.string(),
    title: z.string(),
    tasks: z.array(z.object({
      id: z.string(),
      title: z.string(),
      description: z.string().optional(),
      assignee: z.string().optional(),
    })),
  })),
  description: z.string().optional(),
  ariaLabel: z.string().optional(),
});

export interface DynamicCalendar {
  type: 'Calendar';
  id: string;
  title: string;
  events: {
    id: string;
    title: string;
    start: string; // ISO date string
    end: string;   // ISO date string
    description?: string;
  }[];
  description?: string;
  ariaLabel?: string;
}

export const DynamicCalendarSchema = z.object({
  type: z.literal('Calendar'),
  id: z.string(),
  title: z.string(),
  events: z.array(z.object({
    id: z.string(),
    title: z.string(),
    start: z.string(),
    end: z.string(),
    description: z.string().optional(),
  })),
  description: z.string().optional(),
  ariaLabel: z.string().optional(),
});

export interface DynamicRichTextEditor {
  type: 'RichTextEditor';
  id: string;
  title: string;
  content: string; // Markdown content
  description?: string;
  ariaLabel?: string;
}

export const DynamicRichTextEditorSchema = z.object({
  type: z.literal('RichTextEditor'),
  id: z.string(),
  title: z.string(),
  content: z.string(),
  description: z.string().optional(),
  ariaLabel: z.string().optional(),
});

export const DynamicComponentSchema = z.discriminatedUnion('type', [
  DynamicCardSchema,
  DynamicTableSchema,
  DynamicInputFormSchema,
  DynamicChartSchema,
  DynamicMapSchema,
  DynamicFetchDataSchema,
  DynamicKanbanBoardSchema,
  DynamicCalendarSchema,
  DynamicRichTextEditorSchema,
]);

export type DynamicComponent = z.infer<typeof DynamicComponentSchema>; // Union type for all possible dynamic components

export const DynamicResponseSchema = z.object({
  components: z.array(DynamicComponentSchema),
  backgroundUrl: z.string().optional(),
  layoutClassName: z.string().optional(),
});

export type DynamicResponse = z.infer<typeof DynamicResponseSchema>;
