import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, LogOut, BarChart3 } from 'lucide-react';

import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { useToast } from '../hooks/use-toast';

import { TaskCard } from '../components/TaskCard';
import { TaskForm } from '../components/TaskForm';

import { Task, CreateTaskRequest } from '../models/Task';
import { Category } from '../models/Category';
import { Priority } from '../models/Priority';

import { CategoryResponse } from '../models/Category';
import { PriorityResponse } from '../models/Priority';

import { taskService } from '../services/taskService';
import { categoryService } from '../services/categoryService';
import { priorityService } from '../services/priorityService';
import { StorageService } from '../utils/storage';

import { UpdateTaskRequest } from '../models/Task';

const TasksDashboard: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [priorities, setPriorities] = useState<Priority[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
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

        const [categoriesData, prioritiesData] = await Promise.all([
          categoryService.getAllCategories(),
          priorityService.getAllPriorities(),
        ]);

        const mappedCategories: Category[] = categoriesData.map((cat: CategoryResponse) => ({
          categorieId: cat.categorieId,
          name: cat.name,
        }));

        const mappedPriorities: Priority[] = prioritiesData.map((p: PriorityResponse) => ({
          prioritieId: p.prioritieId,
          name: p.name,
        }));

        setCategories(mappedCategories);
        setPriorities(mappedPriorities);

        if (userId) {
          await loadTasks(mappedCategories, mappedPriorities);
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

  const loadTasks = async (categoriesData?: Category[], prioritiesData?: Priority[]) => {
    if (!userId) return;

    const cats = categoriesData || categories;
    const prios = prioritiesData || priorities;

    try {
      const tasksData = await taskService.getTasksByUser(userId);

      const transformedTasks: Task[] = tasksData.map((taskData: any, index: number) => {
        const matchedCategory = cats.find(c => c.categorieId === taskData.categories?.categorieId);
        const matchedPriority = prios.find(p => p.prioritieId === taskData.priorities?.prioritieId);

        return {
          task_id: taskData.taskId || `temp-${index}`,
          title: taskData.title,
          description: taskData.description,
          due_date: taskData.dueDate,
          completed: taskData.completed,
          category: matchedCategory || { categorieId: '0', name: 'Unknown' } as Category,
          priority: matchedPriority || { prioritieId: '0', name: 'Unknown' } as Priority,
          user: {
            user_id: taskData.user?.userId || userId,
            name: taskData.user?.name || userName || 'Unknown'
          },
        };
      });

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

  const handleCreateTask = async (taskData: CreateTaskRequest) => {
    setIsSubmitting(true);
    try {
      await taskService.createTask(taskData);
      toast({ title: "Success", description: "Task created successfully!" });
      await loadTasks();
      setIsCreateFormOpen(false);
    } catch (error) {
      console.error('Failed to create task:', error);
      toast({ title: "Error", description: "Failed to create task.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update the handleEditTask function in TasksDashboard.tsx

const handleEditTask = async (taskData: CreateTaskRequest) => {
  if (!editingTask) return;

  setIsSubmitting(true);
  try {
    // Find the full category and priority objects
    const selectedCategory = categories.find(
      c => c.name === taskData.categories.name
    );
    const selectedPriority = priorities.find(
      p => p.name === taskData.priorities.name
    );

    // Build update request with BOTH id and name
    const updateData: UpdateTaskRequest = {
      taskId: editingTask.task_id,
      title: taskData.title,
      description: taskData.description,
      dueDate: taskData.dueDate,
      completed: taskData.completed,
      categories: selectedCategory 
        ? { categorieId: selectedCategory.categorieId!, name: selectedCategory.name }
        : undefined,
      priorities: selectedPriority
        ? { prioritieId: selectedPriority.prioritieId!, name: selectedPriority.name }
        : undefined,
    };

    console.log("Sending Update JSON:", JSON.stringify(updateData, null, 2));
    
    await taskService.updateTask(updateData);
    
    toast({ title: "Success", description: "Task updated successfully!" });
    await loadTasks();
    setIsEditFormOpen(false);
    setEditingTask(null);
  } catch (error) {
    console.error('Failed to update task:', error);
    toast({ title: "Error", description: "Failed to update task.", variant: "destructive" });
  } finally {
    setIsSubmitting(false);
  }
};

  const handleOpenEditForm = (task: Task) => {
    setEditingTask(task);
    setIsEditFormOpen(true);
  };

  const handleToggleComplete = async (taskId: String, completed: boolean) => {
    try {
      await taskService.toggleTaskCompletion(taskId, completed);
      toast({ title: "Success", description: `Task marked as ${completed ? 'completed' : 'incomplete'}` });
      await loadTasks();
    } catch (error) {
      console.error('Failed to update task:', error);
      toast({ title: "Error", description: "Failed to update task.", variant: "destructive" });
    }
  };

  const handleDeleteTask = async (taskId: String) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await taskService.deleteTask(taskId);
      toast({ title: "Success", description: "Task deleted successfully" });
      await loadTasks();
    } catch (error) {
      console.error('Failed to delete task:', error);
      toast({ title: "Error", description: "Failed to delete task.", variant: "destructive" });
    }
  };

  const handleLogout = () => {
    StorageService.clearUser();
    navigate('/register');
  };

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const overdueTasks = tasks.filter(t => {
    if (!t.due_date) return false;
    return new Date(t.due_date) < new Date() && !t.completed;
  }).length;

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
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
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
              <Plus className="h-4 w-4" /> New Task
            </Button>
            <Button onClick={handleLogout} variant="outline" size="icon">
              <LogOut className="h-4 w-4" />
            </Button>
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
                      Get started by creating your first task!
                    </p>
                  </div>
                  <Button onClick={() => setIsCreateFormOpen(true)} variant="gradient" className="mt-4">
                    <Plus className="h-4 w-4 mr-2" /> Create Your First Task
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tasks.map(task => (
                <TaskCard
                  key={task.task_id}
                  task={task}
                  onToggleComplete={handleToggleComplete}
                  onDelete={handleDeleteTask}
                  onEdit={handleOpenEditForm}
                />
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

      {/* Task Edit Form */}
      {/* Task Edit Form */}
      <TaskForm
        open={isEditFormOpen}
        onClose={() => {
          setIsEditFormOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleEditTask}
        categories={categories}
        priorities={priorities}
        isLoading={isSubmitting}
        editTask={editingTask}  
      />
    </div>
  );
};

export default TasksDashboard;