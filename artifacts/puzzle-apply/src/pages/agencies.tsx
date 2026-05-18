import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Phone, Mail, Globe, MessageCircle, Star, Building2 } from "lucide-react";
import { useListAgencies, useCreateAgencyReview, getListAgenciesQueryKey } from "@workspace/api-client-react";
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
          <Star
            className={`w-6 h-6 ${n <= value ? "fill-secondary text-secondary" : "text-muted-foreground"}`}
          />
        </button>
      ))}
    </div>
  );
}

export default function Agencies() {
  const { data: agencies = [], isLoading } = useListAgencies();
  const { isSignedIn } = useAuth();
  const queryClient = useQueryClient();
  const { mutate: createReview, isPending } = useCreateAgencyReview();

  const [reviewTarget, setReviewTarget] = useState<number | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  function handleReview(agencyId: number) {
    setReviewTarget(agencyId);
    setRating(5);
    setComment("");
  }

  function submitReview() {
    if (!reviewTarget) return;
    createReview(
      { params: { id: reviewTarget }, data: { rating, comment } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListAgenciesQueryKey() });
          setReviewTarget(null);
        },
      }
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <motion.div initial="hidden" animate="visible" variants={containerVariants}>
        <motion.div variants={itemVariants} className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Agences d'orientation</h1>
          <p className="text-muted-foreground mt-1">Trouvez une agence de confiance pour vous accompagner dans votre projet.</p>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(agencies as any[]).map((agency: any) => (
              <motion.div
                key={agency.id}
                variants={itemVariants}
                whileHover={{ y: -4 }}
                className="bg-card border border-border rounded-xl p-5 shadow-sm flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-semibold text-foreground text-lg">{agency.name}</h2>
                    <div className="flex items-center gap-1 text-muted-foreground text-sm mt-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{agency.city}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-sm font-medium text-secondary">
                    <Star className="w-4 h-4 fill-secondary" />
                    <span>{agency.averageRating ? agency.averageRating.toFixed(1) : "–"}</span>
                    <span className="text-muted-foreground font-normal">({agency.reviewCount})</span>
                  </div>
                </div>

                {agency.countries && agency.countries.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {agency.countries.map((c: string) => (
                      <Badge key={c} variant="outline" className="text-xs">{c}</Badge>
                    ))}
                  </div>
                )}

                {agency.services && agency.services.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {agency.services.slice(0, 3).map((s: string) => (
                      <Badge key={s} className="text-xs bg-primary/10 text-primary border-0">{s}</Badge>
                    ))}
                  </div>
                )}

                {agency.priceRange && (
                  <p className="text-sm text-muted-foreground">
                    Tarif: <span className="font-medium text-foreground">{agency.priceRange}</span>
                  </p>
                )}

                <div className="flex flex-wrap gap-2 mt-auto pt-2 border-t border-border">
                  {agency.whatsapp && (
                    <a
                      href={`https://wa.me/${agency.whatsapp.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 text-xs text-green-600 hover:underline"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                  )}
                  {agency.email && (
                    <a href={`mailto:${agency.email}`} className="flex items-center gap-1 text-xs text-primary hover:underline">
                      <Mail className="w-3.5 h-3.5" />
                      Email
                    </a>
                  )}
                  {agency.website && (
                    <a href={agency.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline">
                      <Globe className="w-3.5 h-3.5" />
                      Site web
                    </a>
                  )}
                  {isSignedIn && (
                    <Button size="sm" variant="outline" className="ml-auto text-xs h-7" onClick={() => handleReview(agency.id)}>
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
          <DialogHeader>
            <DialogTitle>Laisser un avis</DialogTitle>
          </DialogHeader>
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
