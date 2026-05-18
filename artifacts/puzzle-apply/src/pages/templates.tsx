import { motion } from "framer-motion";
import { Download, FileText } from "lucide-react";
import { useListTemplates } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { containerVariants, itemVariants } from "@/components/puzzle-animation";

const categoryLabels: Record<string, string> = {
  cv: "CV",
  letter: "Lettre",
  financial: "Financier",
  other: "Autre",
};

const languageLabels: Record<string, string> = {
  fr: "Français",
  ar: "العربية",
  en: "English",
};

export default function Templates() {
  const { data: templates = [], isLoading } = useListTemplates();

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <motion.div initial="hidden" animate="visible" variants={containerVariants}>
        <motion.div variants={itemVariants} className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Modèles de documents</h1>
          <p className="text-muted-foreground mt-1">Téléchargez des modèles prêts à l'emploi pour vos candidatures.</p>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-40 rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(templates as any[]).map((tpl: any) => (
              <motion.div
                key={tpl.id}
                variants={itemVariants}
                whileHover={{ y: -4 }}
                className="bg-card border border-border rounded-xl p-5 shadow-sm flex flex-col gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-semibold text-foreground text-sm leading-snug">{tpl.title}</h2>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{tpl.description}</p>
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap">
                  <Badge variant="outline" className="text-xs">{languageLabels[tpl.language] ?? tpl.language}</Badge>
                  <Badge className="text-xs bg-secondary/10 text-secondary border-0">{categoryLabels[tpl.category] ?? tpl.category}</Badge>
                  {tpl.fileType && <Badge variant="outline" className="text-xs uppercase">{tpl.fileType}</Badge>}
                </div>

                <a href={tpl.downloadUrl} target="_blank" rel="noreferrer" className="mt-auto">
                  <Button variant="outline" size="sm" className="w-full text-xs h-8">
                    <Download className="w-3.5 h-3.5 mr-1.5" />
                    Télécharger
                  </Button>
                </a>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
