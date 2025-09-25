import React from 'react';
import { Filter, X } from 'lucide-react';

import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './ui/popover';

import { Category } from '../models/Category';
import { Priority } from '../models/Priority';
import { TaskFilters as TaskFiltersType } from '../models/Task';

interface TaskFiltersProps {
  categories: Category[];
  priorities: Priority[];
  filters: TaskFiltersType;
  onFiltersChange: (filters: TaskFiltersType) => void;
}

export const TaskFilters: React.FC<TaskFiltersProps> = ({
  categories,
  priorities,
  filters,
  onFiltersChange,
}) => {
  const clearFilters = () => {
    onFiltersChange({});
  };

  const removeFilter = (filterType: keyof TaskFiltersType) => {
    const newFilters = { ...filters };
    delete newFilters[filterType];
    onFiltersChange(newFilters);
  };

  const hasActiveFilters = Object.keys(filters).length > 0;

  const getActiveFiltersText = () => {
    const activeFilters = [];
    
    if (filters.category_id) {
      const category = categories.find(c => c.categorie_id === filters.category_id);
      if (category) activeFilters.push(`Category: ${category.name}`);
    }
    
    if (filters.priority_id) {
      const priority = priorities.find(p => p.prioritie_id === filters.priority_id);
      if (priority) activeFilters.push(`Priority: ${priority.name}`);
    }
    
    if (filters.completed !== undefined) {
      activeFilters.push(`Status: ${filters.completed ? 'Completed' : 'Incomplete'}`);
    }
    
    return activeFilters;
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Filter className="h-4 w-4" />
            Filters
            {hasActiveFilters && (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                {Object.keys(filters).length}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-4" align="start">
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">Category</h4>
              <Select
                value={filters.category_id?.toString() || ""}
                onValueChange={(value) => {
                  if (value === "") {
                    removeFilter('category_id');
                  } else {
                    onFiltersChange({ ...filters, category_id: parseInt(value) });
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.categorie_id} value={category.categorie_id.toString()}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <h4 className="font-medium mb-2">Priority</h4>
              <Select
                value={filters.priority_id?.toString() || ""}
                onValueChange={(value) => {
                  if (value === "") {
                    removeFilter('priority_id');
                  } else {
                    onFiltersChange({ ...filters, priority_id: parseInt(value) });
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Priorities</SelectItem>
                  {priorities.map((priority) => (
                    <SelectItem key={priority.prioritie_id} value={priority.prioritie_id.toString()}>
                      {priority.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <h4 className="font-medium mb-2">Status</h4>
              <Select
                value={filters.completed !== undefined ? filters.completed.toString() : ""}
                onValueChange={(value) => {
                  if (value === "") {
                    removeFilter('completed');
                  } else {
                    onFiltersChange({ ...filters, completed: value === "true" });
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Tasks</SelectItem>
                  <SelectItem value="false">Incomplete</SelectItem>
                  <SelectItem value="true">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {hasActiveFilters && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearFilters}
                className="w-full"
              >
                Clear All Filters
              </Button>
            )}
          </div>
        </PopoverContent>
      </Popover>

      {/* Active filter badges */}
      {getActiveFiltersText().map((filterText, index) => (
        <Badge key={index} variant="secondary" className="gap-1">
          {filterText}
          <button
            onClick={() => {
              if (filterText.includes('Category:')) removeFilter('category_id');
              if (filterText.includes('Priority:')) removeFilter('priority_id');
              if (filterText.includes('Status:')) removeFilter('completed');
            }}
            className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}
    </div>
  );
};