import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Mail, MessageCircle, Star, BadgeCheck, FileText } from "lucide-react";
import { useListTranslators, useCreateTranslatorReview, getListTranslatorsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { containerVariants, itemVariants } from "@/components/puzzle-animation";

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" onClick={() => onChange(n)} className="focus:outline-none">
          <Star className={`w-6 h-6 ${n <= value ? "fill-secondary text-secondary" : "text-muted-foreground"}`} />
        </button>
      ))}
    </div>
  );
}

export default function Translators() {
  const { data: translators = [], isLoading } = useListTranslators();
  const { isSignedIn } = useAuth();
  const queryClient = useQueryClient();
  const { mutate: createReview, isPending } = useCreateTranslatorReview();

  const [reviewTarget, setReviewTarget] = useState<number | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  function submitReview() {
    if (!reviewTarget) return;
    createReview(
      { params: { id: reviewTarget }, data: { rating, comment } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListTranslatorsQueryKey() });
          setReviewTarget(null);
        },
      }
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <motion.div initial="hidden" animate="visible" variants={containerVariants}>
        <motion.div variants={itemVariants} className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Traducteurs certifiés</h1>
          <p className="text-muted-foreground mt-1">Trouvez un traducteur assermenté pour vos documents académiques.</p>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => <div key={i} className="h-56 rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(translators as any[]).map((t: any) => (
              <motion.div
                key={t.id}
                variants={itemVariants}
                whileHover={{ y: -4 }}
                className="bg-card border border-border rounded-xl p-5 shadow-sm flex flex-col gap-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-semibold text-foreground text-lg">{t.name}</h2>
                      {t.certified && (
                        <BadgeCheck className="w-5 h-5 text-primary" />
                      )}
                    </div>
                    {t.city && (
                      <div className="flex items-center gap-1 text-muted-foreground text-sm mt-0.5">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{t.city}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-sm font-medium text-secondary">
                    <Star className="w-4 h-4 fill-secondary" />
                    <span>{t.averageRating ? t.averageRating.toFixed(1) : "–"}</span>
                    <span className="text-muted-foreground font-normal">({t.reviewCount})</span>
                  </div>
                </div>

                {t.languages && t.languages.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {t.languages.map((l: string) => (
                      <Badge key={l} variant="outline" className="text-xs">{l}</Badge>
                    ))}
                  </div>
                )}

                {t.ratePerPage && (
                  <div className="flex items-center gap-1.5 text-sm">
                    <FileText className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-muted-foreground">Tarif:</span>
                    <span className="font-semibold text-foreground">{t.ratePerPage} TND/page</span>
                  </div>
                )}

                {t.bio && <p className="text-sm text-muted-foreground line-clamp-2">{t.bio}</p>}

                <div className="flex flex-wrap gap-2 mt-auto pt-2 border-t border-border">
                  {t.whatsapp && (
                    <a href={`https://wa.me/${t.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-green-600 hover:underline">
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                  )}
                  {t.email && (
                    <a href={`mailto:${t.email}`} className="flex items-center gap-1 text-xs text-primary hover:underline">
                      <Mail className="w-3.5 h-3.5" />
                      Email
                    </a>
                  )}
                  {isSignedIn && (
                    <Button size="sm" variant="outline" className="ml-auto text-xs h-7" onClick={() => { setReviewTarget(t.id); setRating(5); setComment(""); }}>
                      <Star className="w-3 h-3 mr-1" />
                      Avis
                    </Button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      <Dialog open={reviewTarget !== null} onOpenChange={() => setReviewTarget(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Laisser un avis</DialogTitle></DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div>
              <Label className="mb-2 block">Note</Label>
              <StarRating value={rating} onChange={setRating} />
            </div>
            <div>
              <Label htmlFor="comment" className="mb-2 block">Commentaire (optionnel)</Label>
              <Textarea id="comment" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Partagez votre expérience..." rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewTarget(null)}>Annuler</Button>
            <Button onClick={submitReview} disabled={isPending}>Publier</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
