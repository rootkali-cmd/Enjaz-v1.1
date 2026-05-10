"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, CheckCircle2, Circle, Trash2, ListTodo, Calendar } from "lucide-react";
import { logger } from "@/lib/logger";

const PRIORITY_OPTIONS = [
  { value: "low", label: "منخفضة" },
  { value: "medium", label: "متوسطة" },
  { value: "high", label: "عالية" },
] as const;

export default function TasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const res = await fetch("/api/tasks");
      const data = await res.json();
      setTasks(data.tasks || []);
    } catch (err) {
      logger.error("Load tasks error", { error: String(err) });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const form = new FormData(e.currentTarget);

    try {
      await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.get("title"),
          description: form.get("description"),
          priority: form.get("priority"),
          dueDate: form.get("dueDate") || null,
        }),
      });
      setShowForm(false);
      load();
    } catch (err) {
      logger.error("Save task error", { error: String(err) });
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(task: any) {
    const newStatus = task.status === "done" ? "pending" : "done";
    try {
      await fetch("/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: task.id, status: newStatus }),
      });
      load();
    } catch (err) {
      logger.error("Toggle task error", { error: String(err) });
    }
  }

  async function deleteTask(id: string) {
    try {
      await fetch("/api/tasks", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      load();
    } catch (err) {
      logger.error("Delete task error", { error: String(err) });
    }
  }

  const priorityColors: Record<string, "success" | "warning" | "danger"> = {
    low: "success",
    medium: "warning",
    high: "danger",
  };

  const priorityLabels: Record<string, string> = {
    low: "منخفضة",
    medium: "متوسطة",
    high: "عالية",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">المهام</h1>
          <p className="text-muted-foreground mt-1">تنظيم ومتابعة مهام مشروعك</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4" />
          إضافة مهمة
        </Button>
      </div>

      {showForm && (
        <Card className="animate-fade-in">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input id="title" name="title" label="عنوان المهمة" required />
              <Textarea id="description" name="description" label="وصف المهمة" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select id="priority" name="priority" label="الأولوية" options={PRIORITY_OPTIONS} placeholder="اختر الأولوية" />
                <Input id="dueDate" name="dueDate" type="date" label="تاريخ الاستحقاق" />
              </div>
              <Button type="submit" className="w-full" loading={saving}>
                حفظ المهمة
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">جاري التحميل...</div>
      ) : tasks.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <ListTodo className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">لا توجد مهام بعد</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <Card key={task.id} className={`animate-slide-in ${task.status === "done" ? "opacity-60" : ""}`}>
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <button onClick={() => toggleStatus(task)} className="mt-0.5">
                    {task.status === "done" ? (
                      <CheckCircle2 className="w-5 h-5 text-accent" />
                    ) : (
                      <Circle className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className={`font-semibold ${task.status === "done" ? "line-through text-muted-foreground" : ""}`}>
                        {task.title}
                      </h3>
                      <div className="flex items-center gap-2">
                        <Badge variant={priorityColors[task.priority] || "default"}>
                          {priorityLabels[task.priority] || task.priority}
                        </Badge>
                        <button onClick={() => deleteTask(task.id)} className="p-1 hover:bg-red-50 rounded text-red-400 hover:text-red-600 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {task.description && (
                      <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                    )}
                    {task.dueDate && (
                      <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(task.dueDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
