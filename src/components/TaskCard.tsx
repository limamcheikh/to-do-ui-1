import React from 'react';
import { format, isValid, parseISO } from 'date-fns';
import { Calendar, CheckCircle, Circle, Edit, Trash2 } from 'lucide-react';
import { Task } from '../models/Task';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent, CardFooter, CardHeader } from './ui/card';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  onToggleComplete: (taskId: string, completed: boolean) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: string) => void;
}

const getPriorityBadgeClass = (priorityName: string) => {
  switch (priorityName.toLowerCase()) {
    case 'high':
      return 'bg-red-50 text-red-700 border-red-200';
    case 'medium':
      return 'bg-yellow-50 text-yellow-700 border-yellow-200';
    case 'low':
      return 'bg-green-50 text-green-700 border-green-200';
    default:
      return 'bg-gray-50 text-gray-700 border-gray-200';
  }
};

const parseDate = (dateString: string): Date | null => {
  if (!dateString) return null;
  
  try {
    // Try parsing as ISO string first
    const date = parseISO(dateString);
    if (isValid(date)) return date;
    
    // Fallback to Date constructor
    const fallbackDate = new Date(dateString);
    if (isValid(fallbackDate)) return fallbackDate;
    
    return null;
  } catch {
    return null;
  }
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
}) => {
  const dueDate = parseDate(task.due_date);
  const isOverdue = dueDate ? dueDate < new Date() && !task.completed : false;
  const priorityClass = getPriorityBadgeClass(task.priority?.name ?? '');

  const formattedDate = dueDate 
    ? format(dueDate, 'MMM dd, yyyy')
    : 'No due date';

  return (
    <Card
      className={cn(
        'task-card group',
        task.completed && 'opacity-75',
        isOverdue && 'border-destructive/50'
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onToggleComplete(task.task_id, !task.completed)}
              className="h-6 w-6 p-0"
            >
              {task.completed ? (
                <CheckCircle className="h-5 w-5 text-success" />
              ) : (
                <Circle className="h-5 w-5 text-muted-foreground" />
              )}
            </Button>
            <div className="flex-1 min-w-0">
              <h3
                className={cn(
                  'font-semibold text-card-foreground',
                  task.completed && 'line-through text-muted-foreground'
                )}
              >
                {task.title}
              </h3>
            </div>
          </div>

          <div className="flex gap-1">
            {onEdit && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onEdit(task)}
                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
              >
                <Edit className="h-4 w-4" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(task.task_id)}
                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="pb-3">
        {task.description && (
          <p
            className={cn(
              'text-sm text-muted-foreground mb-3',
              task.completed && 'line-through'
            )}
          >
            {task.description}
          </p>
        )}

        <div className="flex items-center gap-2 mb-3">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span
            className={cn(
              'text-sm',
              isOverdue ? 'text-destructive font-medium' : 'text-muted-foreground'
            )}
          >
            {formattedDate}
          </span>
          {isOverdue && (
            <Badge variant="destructive" className="text-xs">
              Overdue
            </Badge>
          )}
        </div>
      </CardContent>

      <CardFooter className="pt-0">
        <div className="flex items-center justify-between w-full">
          <div className="flex gap-2">
            <Badge
              variant="outline"
              className={cn('text-xs border', priorityClass)}
            >
              {task.priority?.name || 'No priority'}
            </Badge>
            <Badge variant="secondary" className="text-xs">
              {task.category?.name || 'No category'}
            </Badge>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
};