import { DynamicComponent, DynamicCard, DynamicTable, DynamicInputForm, DynamicChart, DynamicMap } from '@/lib/schemas';

export function generateReactCode(components: DynamicComponent[]): string {
  if (components.length === 0) {
    return `// No components to render yet.\n<div></div>`;
  }

  const componentCode = components.map(component => {
    switch (component.type) {
      case 'Card':
        const card = component as DynamicCard;
        return `
          <Card key="${card.id}" className="w-full">
            <CardHeader>
              <CardTitle>${card.title}</CardTitle>
              {${card.description ? `<CardDescription>${card.description}</CardDescription>` : 'null'}}
            </CardHeader>
            <CardContent>
              <p>${card.content}</p>
            </CardContent>
            {${card.footer ? `<CardFooter><p>${card.footer}</p></CardFooter>` : 'null'}}
          </Card>
        `;
      case 'Table':
        const table = component as DynamicTable;
        return `
          <div key="${table.id}" className="w-full col-span-full">
            {${table.title ? `<h2 className="text-2xl font-bold mb-2">${table.title}</h2>` : 'null'}}
            {${table.description ? `<p className="text-gray-500 mb-4">${table.description}</p>` : 'null'}}
            <Table className="min-w-full divide-y divide-gray-200">
              {${table.title ? `<TableCaption>${table.title}</TableCaption>` : 'null'}}
              <TableHeader>
                <TableRow>
                  ${table.headers.map(header => `<TableHead>${header}</TableHead>`).join('\n                  ')}
                </TableRow>
              </TableHeader>
              <TableBody>
                {${JSON.stringify(table.rows)}.map((row, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <TableCell key={cellIndex}>{cell}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        `;
      case 'InputForm':
        const form = component as DynamicInputForm;
        return `
          <Card key="${form.id}" className="w-full col-span-full">
            <CardHeader>
              <CardTitle>${form.title}</CardTitle>
              {${form.description ? `<CardDescription>${form.description}</CardDescription>` : 'null'}}
            </CardHeader>
            <CardContent>
              <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                ${form.fields.map(field => `
                  <div key="${field.id}">
                    <label htmlFor="${field.id}" className="block text-sm font-medium text-gray-700">
                      ${field.label}
                    </label>
                    <Input
                      id="${field.id}"
                      type="${field.type}"
                      placeholder="${field.placeholder || ''}"
                      defaultValue="${field.defaultValue || ''}"
                      className="mt-1 block w-full"
                    />
                  </div>
                `).join('\n                ')}
                <Button type="submit">${form.submitButtonText || 'Submit'}</Button>
              </form>
            </CardContent>
          </Card>
        `;
      case 'Chart':
        const chart = component as DynamicChart;
        const chartTypeComponent = chart.chartType === 'line' ? 'LineChart' : 'BarChart';
        const chartSeriesComponent = chart.chartType === 'line' ? 'Line' : 'Bar';
        const chartSeriesProps = chart.chartType === 'line' ? `type="monotone" dataKey="${chart.valueKey}" stroke="#8884d8" activeDot={{ r: 8 }}` : `dataKey="${chart.valueKey}" fill="#82ca9d"`;
        return `
          <Card key="${chart.id}" className="w-full col-span-full">
            <CardHeader>
              <CardTitle>${chart.title}</CardTitle>
              {${chart.description ? `<CardDescription>${chart.description}</CardDescription>` : 'null'}}
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <${chartTypeComponent}
                  data={${JSON.stringify(chart.data)}}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="${chart.dataKey}" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <${chartSeriesComponent} ${chartSeriesProps} />
                </${chartTypeComponent}>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        `;
      case 'Map':
        const map = component as DynamicMap;
        return `
          <Card key="${map.id}" className="w-full col-span-full h-[400px]">
            <CardHeader>
              <CardTitle>${map.title}</CardTitle>
              {${map.description ? `<CardDescription>${map.description}</CardDescription>` : 'null'}}
            </CardHeader>
            <CardContent className="h-full min-h-[300px] p-0 overflow-hidden rounded-b-lg">
              <MapWidget center={[${map.center[0]}, ${map.center[1]}]} zoom={${map.zoom}} markers={${JSON.stringify(map.markers)}} />
            </CardContent>
          </Card>
        `;
      default:
        return `// Unknown component type: ${(component as any).type}\n<div></div>`;
    }
  }).join('\n');

  return `
import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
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

const MapWidget = dynamic(() => import('@/components/map-widget'), {
  ssr: false,
  loading: () => <p>Loading Map...</p>,
});

export default function GeneratedUI() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
      ${componentCode}
    </div>
  );
}
  `;
}
