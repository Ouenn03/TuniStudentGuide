import { Link } from "wouter";
import { SignUpButton } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { PuzzleContainer, PuzzlePieceItem, PuzzleHeader } from "@/components/puzzle-animation";
import { ArrowRight, CheckCircle2, FileText, Globe, Puzzle } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col gap-16 pb-16">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 lg:pt-24 lg:pb-32 overflow-hidden">
        <PuzzleContainer className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <PuzzleHeader>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary font-medium text-sm mb-6 border border-secondary/20">
              <Puzzle className="w-4 h-4" />
              <span>Piece by piece to your dream university</span>
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-foreground tracking-tight mb-8">
              Assemble your <br className="hidden md:block" />
              <span className="text-primary relative inline-block">
                study abroad future
                <svg className="absolute w-full h-3 -bottom-1 left-0 text-secondary opacity-70" viewBox="0 0 200 9" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.00038 6.5C40.6123 2.62888 111.458 -1.24652 198.502 6.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg>
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              The ultimate command center for Tunisian students. Track deadlines, manage documents, find agencies, and conquer the application puzzle.
            </p>
          </PuzzleHeader>

          <PuzzleContainer className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <PuzzlePieceItem>
              <SignUpButton mode="modal">
                <Button size="lg" className="w-full sm:w-auto text-lg h-14 px-8 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all">
                  Start Your Puzzle <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </SignUpButton>
            </PuzzlePieceItem>
            <PuzzlePieceItem>
              <Link href="/agencies">
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg h-14 px-8 border-2 hover:bg-accent/10">
                  Browse Agencies
                </Button>
              </Link>
            </PuzzlePieceItem>
          </PuzzleContainer>
        </PuzzleContainer>

        {/* Decorative puzzle background pieces */}
        <div className="absolute top-1/4 left-10 w-32 h-32 bg-primary/5 rounded-2xl rotate-12 -z-10 blur-xl"></div>
        <div className="absolute bottom-1/4 right-10 w-48 h-48 bg-secondary/10 rounded-full -z-10 blur-3xl"></div>
      </section>

      {/* Features Grid */}
      <section className="bg-card border-y border-border py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <PuzzleHeader className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground">Everything you need, in one place</h2>
            <p className="mt-4 text-lg text-muted-foreground">No more scattered spreadsheets and lost documents.</p>
          </PuzzleHeader>

          <PuzzleContainer className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<CheckCircle2 className="w-8 h-8 text-primary" />}
              title="Step-by-Step Checklists"
              description="Country-specific roadmaps that break down complex applications into bite-sized puzzle pieces."
            />
            <FeatureCard 
              icon={<FileText className="w-8 h-8 text-secondary" />}
              title="Document Hub"
              description="Securely store your CV, transcripts, and passport. Always ready when you need to apply."
            />
            <FeatureCard 
              icon={<Globe className="w-8 h-8 text-chart-3" />}
              title="Verified Directories"
              description="Find trusted agencies and certified translators rated by other Tunisian students."
            />
          </PuzzleContainer>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <PuzzlePieceItem className="bg-background rounded-2xl p-8 border border-border shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-accent/20 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
      <div className="mb-6 inline-block p-4 rounded-xl bg-card border border-border">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </PuzzlePieceItem>
  );
}
