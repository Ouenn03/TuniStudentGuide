import { useState } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { CalendarDays, Plus, CheckCircle2, Circle, Trash2 } from "lucide-react";
import {
  useListDeadlines,
  useCreateDeadline,
  useUpdateDeadline,
  useDeleteDeadline,
  getListDeadlinesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { containerVariants, itemVariants } from "@/components/puzzle-animation";

const TYPE_COLORS: Record<string, string> = {
  embassy: "bg-blue-100 text-blue-700 border-blue-200",
  university: "bg-green-100 text-green-700 border-green-200",
  language_test: "bg-amber-100 text-amber-700 border-amber-200",
  other: "bg-gray-100 text-gray-700 border-gray-200",
};

const TYPE_LABELS: Record<string, string> = {
  embassy: "Ambassade",
  university: "Université",
  language_test: "Test de langue",
  other: "Autre",
};

export default function Deadlines() {
  const { data: deadlines = [], isLoading } = useListDeadlines();
  const queryClient = useQueryClient();
  const { mutate: createDeadline, isPending } = useCreateDeadline();
  const { mutate: updateDeadline } = useUpdateDeadline();
  const { mutate: deleteDeadline } = useDeleteDeadline();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    type: "university",
    dueDate: "",
    description: "",
    country: "",
  });

  function handleCreate() {
    if (!form.title || !form.dueDate) return;
    createDeadline(
      {
        data: {
          title: form.title,
          type: form.type as any,
          dueDate: form.dueDate,
          description: form.description || undefined,
          country: form.country || undefined,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListDeadlinesQueryKey() });
          setShowForm(false);
          setForm({ title: "", type: "university", dueDate: "", description: "", country: "" });
        },
      }
    );
  }

  function handleToggle(id: number, completed: boolean) {
    updateDeadline(
      { params: { id }, data: { completed: !completed } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListDeadlinesQueryKey() }) }
    );
  }

  function handleDelete(id: number) {
    deleteDeadline(
      { params: { id } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListDeadlinesQueryKey() }) }
    );
  }

  const sorted = [...(deadlines as any[])].sort(
    (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  );

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <motion.div initial="hidden" animate="visible" variants={containerVariants}>
        <motion.div variants={itemVariants} className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Mes échéances</h1>
            <p className="text-muted-foreground mt-1">Ne manquez aucune date limite importante.</p>
          </div>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Ajouter
          </Button>
        </motion.div>

        {isLoading ? (
          <div className="flex flex-col gap-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-20 rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : sorted.length === 0 ? (
          <motion.div variants={itemVariants} className="text-center py-16 bg-card border border-dashed border-border rounded-xl">
            <CalendarDays className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Aucune échéance ajoutée. Commencez par en créer une.</p>
          </motion.div>
        ) : (
          <div className="flex flex-col gap-3">
            {sorted.map((d: any) => {
              const isPast = new Date(d.dueDate) < new Date() && !d.completed;
              return (
                <motion.div
                  key={d.id}
                  variants={itemVariants}
                  className={`bg-card border rounded-xl p-4 flex items-start gap-3 ${
                    d.completed ? "opacity-60" : isPast ? "border-destructive/40 bg-destructive/5" : "border-border"
                  }`}
                >
                  <button
                    onClick={() => handleToggle(d.id, d.completed)}
                    className="mt-0.5 flex-shrink-0 focus:outline-none"
                  >
                    {d.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                    ) : (
                      <Circle className="w-5 h-5 text-muted-foreground" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className={`font-medium text-sm ${d.completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                        {d.title}
                      </p>
                      <Badge variant="outline" className={`text-xs ${TYPE_COLORS[d.type] ?? TYPE_COLORS.other}`}>
                        {TYPE_LABELS[d.type] ?? d.type}
                      </Badge>
                      {d.country && <Badge variant="outline" className="text-xs">{d.country}</Badge>}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <CalendarDays className="w-3.5 h-3.5" />
                      <span className={isPast ? "text-destructive font-medium" : ""}>
                        {format(new Date(d.dueDate + "T00:00:00"), "d MMMM yyyy", { locale: fr })}
                        {isPast && " — En retard"}
                      </span>
                    </div>
                    {d.description && <p className="text-xs text-muted-foreground mt-1">{d.description}</p>}
                  </div>
                  <button onClick={() => handleDelete(d.id)} className="text-muted-foreground hover:text-destructive transition-colors focus:outline-none flex-shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nouvelle échéance</DialogTitle></DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div>
              <Label htmlFor="title" className="mb-1.5 block">Titre *</Label>
              <Input id="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ex: Dépôt dossier Campus France" />
            </div>
            <div>
              <Label className="mb-1.5 block">Type *</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="embassy">Ambassade</SelectItem>
                  <SelectItem value="university">Université</SelectItem>
                  <SelectItem value="language_test">Test de langue</SelectItem>
                  <SelectItem value="other">Autre</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="dueDate" className="mb-1.5 block">Date limite *</Label>
              <Input id="dueDate" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="country" className="mb-1.5 block">Pays (optionnel)</Label>
              <Input id="country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="Ex: France" />
            </div>
            <div>
              <Label htmlFor="desc" className="mb-1.5 block">Description (optionnel)</Label>
              <Textarea id="desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Détails..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Annuler</Button>
            <Button onClick={handleCreate} disabled={isPending || !form.title || !form.dueDate}>Ajouter</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
