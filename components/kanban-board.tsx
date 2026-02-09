import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DynamicKanbanBoard } from '@/lib/schemas';

interface KanbanBoardProps {
  board: DynamicKanbanBoard;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ board }) => {
  return (
    <Card className="w-full col-span-full" aria-label={board.ariaLabel}>
      <CardHeader>
        <CardTitle>{board.title}</CardTitle>
        {board.description && <CardDescription>{board.description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-4">
          {board.columns.map(column => (
            <div key={column.id} className="flex-1 min-w-[250px] bg-secondary/30 p-4 rounded-lg shadow-inner">
              <h3 className="text-lg font-semibold mb-3 border-b pb-2">{column.title}</h3>
              <div className="space-y-3">
                {column.tasks.map(task => (
                  <Card key={task.id} className="bg-background">
                    <CardHeader className="p-3 pb-0">
                      <CardTitle className="text-base">{task.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-3 pt-0 text-sm text-gray-600">
                      {task.description && <p>{task.description}</p>}
                      {task.assignee && <p className="text-xs text-gray-500 mt-1">Assignee: {task.assignee}</p>}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};