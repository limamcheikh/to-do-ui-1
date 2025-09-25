import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, LogOut, User, BarChart3 } from 'lucide-react';

import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { useToast } from '../hooks/use-toast';

import { TaskCard } from '../components/TaskCard';
import { TaskForm } from '../components/TaskForm';
import { TaskFilters } from '../components/TaskFilters';

import { Task, TaskFilters as TaskFiltersType, CreateTaskRequest } from '../models/Task';
import { Category } from '../models/Category';
import { Priority } from '../models/Priority';

import { taskService } from '../services/taskService';
import { categoryService } from '../services/categoryService';
import { priorityService } from '../services/priorityService';
import { StorageService } from '../utils/storage';

const TasksDashboard: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [priorities, setPriorities] = useState<Priority[]>([]);
  const [filters, setFilters] = useState<TaskFiltersType>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const { toast } = useToast();

  const userId = StorageService.getUserId();
  const userName = StorageService.getUserName();

  // Redirect if not logged in
  useEffect(() => {
    if (!userId) {
      navigate('/register');
    }
  }, [userId, navigate]);

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        
        // Load categories and priorities in parallel
        const [categoriesData, prioritiesData] = await Promise.all([
          categoryService.getAllCategories(),
          priorityService.getAllPriorities(),
        ]);

        setCategories(categoriesData);
        setPriorities(prioritiesData);

        // Load tasks
        if (userId) {
          await loadTasks();
        }
      } catch (error) {
        console.error('Failed to load data:', error);
        toast({
          title: "Error",
          description: "Failed to load data. Please refresh the page.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [userId]);

  // Load tasks with filters
  const loadTasks = async () => {
    if (!userId) return;

    try {
      const tasksData = await taskService.getTasksByUser(userId, filters);
      
      // Transform the raw task data to include full category and priority objects
      const transformedTasks: Task[] = tasksData.map(taskData => ({
        task_id: taskData.task_id,
        title: taskData.title,
        description: taskData.description,
        due_date: taskData.due_date,
        completed: taskData.completed,
        category: categories.find(c => c.categorie_id === taskData.categories_categorie_id) || { categorie_id: 0, name: 'Unknown' },
        priority: priorities.find(p => p.prioritie_id === taskData.priorities_prioritie_id) || { prioritie_id: 0, name: 'Unknown' },
        user: { user_id: taskData.user_user_id, name: userName || 'Unknown' },
      }));

      setTasks(transformedTasks);
    } catch (error) {
      console.error('Failed to load tasks:', error);
      toast({
        title: "Error",
        description: "Failed to load tasks. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Reload tasks when filters change
  useEffect(() => {
    if (categories.length > 0 && priorities.length > 0) {
      loadTasks();
    }
  }, [filters, categories, priorities]);

  const handleCreateTask = async (taskData: CreateTaskRequest) => {
    setIsSubmitting(true);
    try {
      await taskService.createTask(taskData);
      toast({
        title: "Success",
        description: "Task created successfully!",
      });
      await loadTasks(); // Reload tasks
    } catch (error) {
      console.error('Failed to create task:', error);
      toast({
        title: "Error",
        description: "Failed to create task. Please try again.",
        variant: "destructive",
      });
      throw error; // Re-throw to keep form open
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleComplete = async (taskId: number, completed: boolean) => {
    try {
      await taskService.toggleTaskCompletion(taskId, completed);
      toast({
        title: "Success",
        description: `Task marked as ${completed ? 'completed' : 'incomplete'}`,
      });
      await loadTasks(); // Reload tasks
    } catch (error) {
      console.error('Failed to update task:', error);
      toast({
        title: "Error",
        description: "Failed to update task. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      await taskService.deleteTask(taskId);
      toast({
        title: "Success",
        description: "Task deleted successfully",
      });
      await loadTasks(); // Reload tasks
    } catch (error) {
      console.error('Failed to delete task:', error);
      toast({
        title: "Error",
        description: "Failed to delete task. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleLogout = () => {
    StorageService.clearUser();
    navigate('/register');
  };

  // Task statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const overdueTasks = tasks.filter(t => new Date(t.due_date) < new Date() && !t.completed).length;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading your tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-lg">
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-card-foreground">Task Dashboard</h1>
                <p className="text-sm text-muted-foreground">Welcome back, {userName}!</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button onClick={() => setIsCreateFormOpen(true)} variant="gradient" className="gap-2">
                <Plus className="h-4 w-4" />
                New Task
              </Button>
              <Button onClick={handleLogout} variant="outline" size="icon">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Tasks</CardDescription>
              <CardTitle className="text-2xl">{totalTasks}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Completed</CardDescription>
              <CardTitle className="text-2xl text-success">{completedTasks}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Pending</CardDescription>
              <CardTitle className="text-2xl text-warning">{pendingTasks}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Overdue</CardDescription>
              <CardTitle className="text-2xl text-destructive">{overdueTasks}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <TaskFilters
            categories={categories}
            priorities={priorities}
            filters={filters}
            onFiltersChange={setFilters}
          />
        </div>

        {/* Tasks Grid */}
        <div className="space-y-4">
          {tasks.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <div className="max-w-md mx-auto space-y-4">
                  <div className="bg-muted/50 rounded-full w-16 h-16 flex items-center justify-center mx-auto">
                    <Plus className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-card-foreground">No tasks found</h3>
                    <p className="text-muted-foreground">
                      {Object.keys(filters).length > 0 
                        ? "No tasks match your current filters. Try adjusting them."
                        : "Get started by creating your first task!"}
                    </p>
                  </div>
                  {Object.keys(filters).length === 0 && (
                    <Button onClick={() => setIsCreateFormOpen(true)} variant="gradient" className="mt-4">
                      <Plus className="h-4 w-4 mr-2" />
                      Create Your First Task
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tasks.map((task) => (
                <div key={task.task_id} className="group">
                  <TaskCard
                    task={task}
                    onToggleComplete={handleToggleComplete}
                    onDelete={handleDeleteTask}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Task Creation Form */}
      <TaskForm
        open={isCreateFormOpen}
        onClose={() => setIsCreateFormOpen(false)}
        onSubmit={handleCreateTask}
        categories={categories}
        priorities={priorities}
        isLoading={isSubmitting}
      />
    </div>
  );
};

export default TasksDashboard;