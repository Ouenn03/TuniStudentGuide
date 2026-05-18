import { useState } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { ArrowLeft, MessageSquare, Send } from "lucide-react";
import {
  useGetForumPost,
  useCreateForumReply,
  getGetForumPostQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth, SignInButton } from "@clerk/react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { containerVariants, itemVariants } from "@/components/puzzle-animation";

const CATEGORY_COLORS: Record<string, string> = {
  France: "bg-blue-100 text-blue-700 border-blue-200",
  Canada: "bg-red-100 text-red-700 border-red-200",
  Turquie: "bg-teal-100 text-teal-700 border-teal-200",
  Allemagne: "bg-gray-100 text-gray-700 border-gray-200",
  UAE: "bg-amber-100 text-amber-700 border-amber-200",
  general: "bg-muted text-muted-foreground border-border",
};

export default function ForumPost() {
  const params = useParams<{ id: string }>();
  const postId = params.id ? parseInt(params.id) : 0;
  const [, setLocation] = useLocation();
  const { isSignedIn } = useAuth();
  const queryClient = useQueryClient();
  const [replyContent, setReplyContent] = useState("");

  const { data: post, isLoading } = useGetForumPost(postId, {
    query: { enabled: !!postId },
  });
  const { mutate: createReply, isPending } = useCreateForumReply();

  function handleReply() {
    if (!replyContent.trim() || !postId) return;
    createReply(
      { params: { id: postId }, data: { content: replyContent } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetForumPostQueryKey(postId) });
          setReplyContent("");
        },
      }
    );
  }

  if (isLoading) {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <div className="h-48 rounded-xl bg-muted animate-pulse mb-4" />
        <div className="h-32 rounded-xl bg-muted animate-pulse" />
      </div>
    );
  }

  if (!post) return <div className="p-6 text-center text-muted-foreground">Post introuvable.</div>;

  const p = post as any;
  const replies = p.replies ?? [];

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <motion.div initial="hidden" animate="visible" variants={containerVariants}>
        <motion.div variants={itemVariants} className="mb-6">
          <button
            onClick={() => setLocation("/forum")}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour au forum
          </button>

          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {p.category && (
                <Badge variant="outline" className={`text-xs ${CATEGORY_COLORS[p.category] ?? CATEGORY_COLORS.general}`}>
                  {p.category}
                </Badge>
              )}
            </div>
            <h1 className="text-xl font-bold text-foreground mb-3">{p.title}</h1>
            <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{p.content}</p>
            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border text-xs text-muted-foreground">
              <span className="font-medium">{p.authorName}</span>
              <span>{format(new Date(p.createdAt), "d MMMM yyyy", { locale: fr })}</span>
              <span className="flex items-center gap-1">
                <MessageSquare className="w-3 h-3" />
                {replies.length} {replies.length === 1 ? "réponse" : "réponses"}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Replies */}
        {replies.length > 0 && (
          <motion.div variants={itemVariants} className="flex flex-col gap-3 mb-6">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Réponses</h2>
            {replies.map((reply: any, idx: number) => (
              <motion.div
                key={reply.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-card border border-border rounded-xl p-4 ml-4 relative"
              >
                <div className="absolute -left-4 top-4 w-4 h-px bg-border" />
                <p className="text-sm text-foreground leading-relaxed">{reply.content}</p>
                <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
                  <span className="font-medium">{reply.authorName}</span>
                  <span>{format(new Date(reply.createdAt), "d MMM yyyy", { locale: fr })}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Reply form */}
        <motion.div variants={itemVariants} className="bg-card border border-border rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground mb-3">Votre réponse</h2>
          {isSignedIn ? (
            <div className="flex flex-col gap-3">
              <Textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Partagez votre expérience ou répondez à la question..."
                rows={4}
              />
              <Button onClick={handleReply} disabled={isPending || !replyContent.trim()} className="self-end">
                <Send className="w-4 h-4 mr-2" />
                Répondre
              </Button>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-muted-foreground text-sm mb-3">Connectez-vous pour répondre.</p>
              <SignInButton mode="modal">
                <Button variant="outline" size="sm">Se connecter</Button>
              </SignInButton>
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
