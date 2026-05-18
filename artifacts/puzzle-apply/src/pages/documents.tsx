import { useState } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { FileUp, Trash2, File, UploadCloud } from "lucide-react";
import {
  useListDocuments,
  useCreateDocument,
  useDeleteDocument,
  getListDocumentsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { containerVariants, itemVariants } from "@/components/puzzle-animation";

const DOC_TYPES: Record<string, string> = {
  cv: "CV",
  letter: "Lettre de motivation",
  transcript: "Relevé de notes",
  passport: "Passeport",
  other: "Autre",
};

const TYPE_COLORS: Record<string, string> = {
  cv: "bg-blue-100 text-blue-700 border-blue-200",
  letter: "bg-purple-100 text-purple-700 border-purple-200",
  transcript: "bg-green-100 text-green-700 border-green-200",
  passport: "bg-amber-100 text-amber-700 border-amber-200",
  other: "bg-gray-100 text-gray-700 border-gray-200",
};

function formatBytes(bytes: number | null): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Documents() {
  const { data: documents = [], isLoading } = useListDocuments();
  const queryClient = useQueryClient();
  const { mutate: createDoc, isPending } = useCreateDocument();
  const { mutate: deleteDoc } = useDeleteDocument();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", type: "cv" });

  function handleCreate() {
    if (!form.name) return;
    createDoc(
      { data: { name: form.name, type: form.type as any, storageKey: `pending/${Date.now()}` } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey() });
          setShowForm(false);
          setForm({ name: "", type: "cv" });
        },
      }
    );
  }

  function handleDelete(id: number) {
    deleteDoc(
      { params: { id } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey() }) }
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <motion.div initial="hidden" animate="visible" variants={containerVariants}>
        <motion.div variants={itemVariants} className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Hub de documents</h1>
            <p className="text-muted-foreground mt-1">Gérez tous vos documents de candidature en un seul endroit.</p>
          </div>
          <Button onClick={() => setShowForm(true)}>
            <FileUp className="w-4 h-4 mr-2" />
            Ajouter
          </Button>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => <div key={i} className="h-40 rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : (documents as any[]).length === 0 ? (
          <motion.div variants={itemVariants} className="text-center py-20 bg-card border border-dashed border-border rounded-xl">
            <UploadCloud className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-foreground font-medium mb-1">Aucun document</p>
            <p className="text-sm text-muted-foreground">Commencez par ajouter votre CV ou lettre de motivation.</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(documents as any[]).map((doc: any) => (
              <motion.div
                key={doc.id}
                variants={itemVariants}
                whileHover={{ y: -3 }}
                className="bg-card border border-border rounded-xl p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <File className="w-5 h-5 text-primary" />
                  </div>
                  <button
                    onClick={() => handleDelete(doc.id)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <p className="font-medium text-sm text-foreground leading-snug">{doc.name}</p>
                  {doc.sizeBytes && (
                    <p className="text-xs text-muted-foreground mt-0.5">{formatBytes(doc.sizeBytes)}</p>
                  )}
                </div>
                <div className="flex items-center justify-between mt-auto">
                  <Badge variant="outline" className={`text-xs ${TYPE_COLORS[doc.type] ?? TYPE_COLORS.other}`}>
                    {DOC_TYPES[doc.type] ?? doc.type}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(doc.createdAt), "d MMM yy", { locale: fr })}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader><DialogTitle>Ajouter un document</DialogTitle></DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div>
              <Label htmlFor="name" className="mb-1.5 block">Nom du document *</Label>
              <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex: CV_Mohamed_2024.pdf" />
            </div>
            <div>
              <Label className="mb-1.5 block">Type *</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="cv">CV</SelectItem>
                  <SelectItem value="letter">Lettre de motivation</SelectItem>
                  <SelectItem value="transcript">Relevé de notes</SelectItem>
                  <SelectItem value="passport">Passeport</SelectItem>
                  <SelectItem value="other">Autre</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Annuler</Button>
            <Button onClick={handleCreate} disabled={isPending || !form.name}>Ajouter</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
