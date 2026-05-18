import { useState } from "react";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { MessageSquare, Plus, ChevronRight } from "lucide-react";
import {
  useListForumPosts,
  useCreateForumPost,
  getListForumPostsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth, SignInButton } from "@clerk/react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { containerVariants, itemVariants } from "@/components/puzzle-animation";

const CATEGORY_COLORS: Record<string, string> = {
  France: "bg-blue-100 text-blue-700 border-blue-200",
  Canada: "bg-red-100 text-red-700 border-red-200",
  Turquie: "bg-teal-100 text-teal-700 border-teal-200",
  Allemagne: "bg-gray-100 text-gray-700 border-gray-200",
  UAE: "bg-amber-100 text-amber-700 border-amber-200",
  general: "bg-muted text-muted-foreground border-border",
};

export default function Forum() {
  const [, setLocation] = useLocation();
  const { isSignedIn } = useAuth();
  const queryClient = useQueryClient();
  const { data: postsData, isLoading } = useListForumPosts({ query: { page: 1 } });
  const { mutate: createPost, isPending } = useCreateForumPost();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", content: "", category: "general" });

  const posts = (postsData as any)?.posts ?? [];

  function handleCreate() {
    if (!form.title || !form.content) return;
    createPost(
      { data: { title: form.title, content: form.content, category: form.category } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListForumPostsQueryKey() });
          setShowForm(false);
          setForm({ title: "", content: "", category: "general" });
        },
      }
    );
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <motion.div initial="hidden" animate="visible" variants={containerVariants}>
        <motion.div variants={itemVariants} className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Forum Q&A</h1>
            <p className="text-muted-foreground mt-1">Posez vos questions, partagez vos expériences.</p>
          </div>
          {isSignedIn ? (
            <Button onClick={() => setShowForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Nouveau post
            </Button>
          ) : (
            <SignInButton mode="modal">
              <Button variant="outline">Se connecter pour poster</Button>
            </SignInButton>
          )}
        </motion.div>

        {isLoading ? (
          <div className="flex flex-col gap-3">
            {[1, 2, 3, 4].map((i) => <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : posts.length === 0 ? (
          <motion.div variants={itemVariants} className="text-center py-16 bg-card border border-dashed border-border rounded-xl">
            <MessageSquare className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Aucune discussion pour le moment. Soyez le premier !</p>
          </motion.div>
        ) : (
          <div className="flex flex-col gap-3">
            {posts.map((post: any) => (
              <motion.div
                key={post.id}
                variants={itemVariants}
                whileHover={{ x: 4 }}
                className="bg-card border border-border rounded-xl p-4 cursor-pointer hover:border-primary/40 transition-all"
                onClick={() => setLocation(`/forum/${post.id}`)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      {post.category && (
                        <Badge variant="outline" className={`text-xs ${CATEGORY_COLORS[post.category] ?? CATEGORY_COLORS.general}`}>
                          {post.category}
                        </Badge>
                      )}
                    </div>
                    <h2 className="font-semibold text-foreground text-sm leading-snug">{post.title}</h2>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{post.content}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />
                </div>
                <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                  <span>{post.authorName}</span>
                  <span>{formatDistanceToNow(new Date(post.createdAt), { locale: fr, addSuffix: true })}</span>
                  <span className="flex items-center gap-1">
                    <MessageSquare className="w-3 h-3" />
                    {post.replyCount}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Nouveau sujet</DialogTitle></DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div>
              <Label htmlFor="title" className="mb-1.5 block">Titre *</Label>
              <Input id="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Votre question ou sujet..." />
            </div>
            <div>
              <Label className="mb-1.5 block">Catégorie</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">Général</SelectItem>
                  <SelectItem value="France">France</SelectItem>
                  <SelectItem value="Canada">Canada</SelectItem>
                  <SelectItem value="Turquie">Turquie</SelectItem>
                  <SelectItem value="Allemagne">Allemagne</SelectItem>
                  <SelectItem value="UAE">UAE</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="content" className="mb-1.5 block">Contenu *</Label>
              <Textarea id="content" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={5} placeholder="Décrivez votre question ou partagez votre expérience..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Annuler</Button>
            <Button onClick={handleCreate} disabled={isPending || !form.title || !form.content}>Publier</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
