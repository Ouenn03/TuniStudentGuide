import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Circle, ChevronRight } from "lucide-react";
import {
  useListChecklists,
  useGetChecklist,
  useToggleChecklistStep,
  getGetChecklistQueryKey,
  getListChecklistsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth, SignInButton } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { containerVariants, itemVariants } from "@/components/puzzle-animation";

const COUNTRIES = ["France", "Canada", "Turquie", "Allemagne", "UAE"];

const countryFlags: Record<string, string> = {
  France: "FR",
  Canada: "CA",
  Turquie: "TR",
  Allemagne: "DE",
  UAE: "AE",
};

export default function Checklists() {
  const [activeCountry, setActiveCountry] = useState("France");
  const { isSignedIn } = useAuth();
  const queryClient = useQueryClient();
  const { data: checklists = [] } = useListChecklists();
  const { mutate: toggleStep } = useToggleChecklistStep();

  const activeChecklist = (checklists as any[]).find((c: any) => c.country === activeCountry);
  const checklistId = activeChecklist?.id;

  const { data: detail, isLoading } = useGetChecklist(checklistId, {
    query: { enabled: !!checklistId },
  });

  const steps = (detail as any)?.steps ?? [];
  const completedCount = steps.filter((s: any) => s.completed).length;
  const totalCount = steps.length;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  function handleToggle(stepId: number, currentCompleted: boolean) {
    if (!checklistId || !isSignedIn) return;
    toggleStep(
      { params: { id: checklistId, stepId }, data: { completed: !currentCompleted } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetChecklistQueryKey(checklistId) });
          queryClient.invalidateQueries({ queryKey: getListChecklistsQueryKey() });
        },
      }
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <motion.div initial="hidden" animate="visible" variants={containerVariants}>
        <motion.div variants={itemVariants} className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">Checklists par pays</h1>
          <p className="text-muted-foreground mt-1">Suivez chaque étape de votre dossier de candidature.</p>
        </motion.div>

        {/* Country tabs */}
        <motion.div variants={itemVariants} className="flex flex-wrap gap-2 mb-6">
          {COUNTRIES.map((country) => {
            const cl = (checklists as any[]).find((c: any) => c.country === country);
            return (
              <button
                key={country}
                onClick={() => setActiveCountry(country)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeCountry === country
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-card border border-border text-foreground hover:border-primary/50"
                }`}
              >
                {country}
                {cl && (
                  <span className="ml-2 text-xs opacity-70">
                    {cl.completedCount}/{cl.stepCount}
                  </span>
                )}
              </button>
            );
          })}
        </motion.div>

        {/* Progress */}
        {activeChecklist && (
          <motion.div variants={itemVariants} className="bg-card border border-border rounded-xl p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground">Progression — {activeCountry}</span>
              <Badge className="bg-primary/10 text-primary border-0">{progress}%</Badge>
            </div>
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-muted-foreground mt-2">{completedCount} sur {totalCount} étapes complétées</p>
          </motion.div>
        )}

        {/* Steps */}
        {!isSignedIn && (
          <motion.div variants={itemVariants} className="bg-muted rounded-xl p-6 text-center mb-4">
            <p className="text-muted-foreground mb-3">Connectez-vous pour suivre votre progression.</p>
            <SignInButton mode="modal">
              <Button>Se connecter</Button>
            </SignInButton>
          </motion.div>
        )}

        {isLoading ? (
          <div className="flex flex-col gap-3">
            {[1, 2, 3, 4].map((i) => <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCountry}
              initial="hidden"
              animate="visible"
              variants={containerVariants}
              className="flex flex-col gap-3"
            >
              {steps.map((step: any, idx: number) => (
                <motion.div
                  key={step.id}
                  variants={itemVariants}
                  whileTap={{ scale: 0.98 }}
                  className={`bg-card border rounded-xl p-4 cursor-pointer transition-all ${
                    step.completed ? "border-primary/30 bg-primary/5" : "border-border hover:border-primary/30"
                  }`}
                  onClick={() => handleToggle(step.id, step.completed)}
                >
                  <div className="flex items-start gap-3">
                    <motion.div
                      animate={{ scale: step.completed ? [1.2, 1] : 1 }}
                      transition={{ type: "spring", stiffness: 400, damping: 20 }}
                      className="mt-0.5 flex-shrink-0"
                    >
                      {step.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-primary" />
                      ) : (
                        <Circle className="w-5 h-5 text-muted-foreground" />
                      )}
                    </motion.div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground font-mono">#{step.order}</span>
                        <p className={`font-medium text-sm ${step.completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                          {step.title}
                        </p>
                      </div>
                      {step.description && (
                        <p className="text-xs text-muted-foreground mt-1">{step.description}</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </motion.div>
    </div>
  );
}
