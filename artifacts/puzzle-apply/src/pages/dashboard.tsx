import { useGetDashboardSummary, useGetMyProgress, useGetUpcomingDeadlines } from "@workspace/api-client-react";
import { PuzzleContainer, PuzzlePieceItem, PuzzleHeader } from "@/components/puzzle-animation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Calendar, CheckCircle2, FileText, MessageSquare } from "lucide-react";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: progress, isLoading: loadingProgress } = useGetMyProgress();
  const { data: deadlines, isLoading: loadingDeadlines } = useGetUpcomingDeadlines();

  if (loadingSummary || loadingProgress || loadingDeadlines) {
    return <div className="p-8">Loading your puzzle...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <PuzzleHeader>
        <h1 className="text-3xl font-bold text-foreground">Your Master Puzzle</h1>
        <p className="text-muted-foreground mt-2">See the big picture of your study abroad journey.</p>
      </PuzzleHeader>

      {/* Progress Section */}
      <PuzzleContainer className="grid lg:grid-cols-3 gap-6">
        <PuzzlePieceItem className="lg:col-span-2">
          <Card className="h-full border-2 border-primary/20 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                <path d="M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.952.151-1.25.59l-1.125 1.653c-.383.564-.383 1.268 0 1.832l1.125 1.653c.298.439.78.66 1.25.59a.98.98 0 0 1 .837.276l1.611 1.611c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704-1.087.706-1.704.706-1.233-.235-1.704-.706l-1.568-1.568a.98.98 0 0 0-.878-.289c-.322.049-.648-.059-.878-.289l-1.568-1.568c-.47-.47-1.087-.706-1.704-.706s-1.233.235-1.704.706-1.087.706-1.704.706-1.233-.235-1.704-.706l-1.611-1.611a.98.98 0 0 1-.276-.837c.07-.47-.151-.952-.59-1.25l-1.653-1.125c-.564-.383-1.268-.383-1.832 0l-1.653 1.125c-.439.298-.66.78-.59 1.25a.98.98 0 0 1-.276.837l-1.611 1.611c-.47.47-1.087.706-1.704.706s-1.233-.235-1.704-.706-1.087-.706-1.704-.706-1.233-.235-1.704-.706l-1.568-1.568a.98.98 0 0 0-.878-.289c-.322.049-.648-.059-.878-.289l-1.568-1.568c-.47-.47-.706-1.087-.706-1.704s.235-1.233.706-1.704l1.611-1.611a.98.98 0 0 1 .837-.276c.47.07.952-.151 1.25-.59l1.125-1.653c.383-.564.383-1.268 0-1.832l-1.125-1.653c-.298-.439-.78-.66-1.25-.59a.98.98 0 0 1-.837-.276l-1.611-1.611c-.47-.47-.706-1.087-.706-1.704s.235-1.233.706-1.704 1.087-.706 1.704-.706 1.233.235 1.704.706l1.568 1.568c.23.23.556.338.878.289.322-.049.648.059.878.289l1.568 1.568c.47.47 1.087.706 1.704.706s1.233-.235 1.704-.706 1.087-.706 1.704-.706 1.233-.235 1.704-.706l1.611-1.611a.98.98 0 0 1 .276-.837c-.07-.47.151-.952.59-1.25l1.653-1.125c.564-.383 1.268-.383 1.832 0l1.653 1.125c.439.298.66.78.59 1.25a.98.98 0 0 1 .276.837l1.611 1.611c.47.47 1.087.706 1.704.706s1.233-.235 1.704-.706 1.087-.706 1.704-.706 1.233-.235 1.704-.706l1.568-1.568c.23-.23.556-.338.878-.289z" />
              </svg>
            </div>
            <CardHeader>
              <CardTitle className="text-2xl">Overall Completion</CardTitle>
              <CardDescription>You're making great progress towards your goal.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-4 mb-4">
                <span className="text-5xl font-black text-primary">{progress?.percentage}%</span>
                <span className="text-muted-foreground pb-1">{progress?.completedPieces} of {progress?.totalPieces} pieces placed</span>
              </div>
              <Progress value={progress?.percentage} className="h-4 w-full bg-secondary/20" />
            </CardContent>
          </Card>
        </PuzzlePieceItem>

        <PuzzlePieceItem>
          <Card className="h-full bg-secondary/10 border-secondary/20">
            <CardHeader>
              <CardTitle className="text-lg">Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 bg-background p-3 rounded-lg border shadow-sm">
                <FileText className="w-5 h-5 text-primary" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Documents</p>
                </div>
                <span className="font-bold">{summary?.documentsUploaded}</span>
              </div>
              <div className="flex items-center gap-3 bg-background p-3 rounded-lg border shadow-sm">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Checklist Steps</p>
                </div>
                <span className="font-bold">{summary?.checklistsProgress}</span>
              </div>
              <div className="flex items-center gap-3 bg-background p-3 rounded-lg border shadow-sm">
                <MessageSquare className="w-5 h-5 text-accent" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Forum Posts</p>
                </div>
                <span className="font-bold">{summary?.forumPosts}</span>
              </div>
            </CardContent>
          </Card>
        </PuzzlePieceItem>
      </PuzzleContainer>

      {/* Deadlines Section */}
      <PuzzleHeader className="pt-6">
        <h2 className="text-2xl font-bold text-foreground">Upcoming Deadlines</h2>
      </PuzzleHeader>
      
      <PuzzleContainer className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {deadlines && deadlines.length > 0 ? (
          deadlines.map((deadline) => (
            <PuzzlePieceItem key={deadline.id}>
              <Card className={`border-l-4 ${deadline.completed ? 'border-l-green-500 opacity-70' : 'border-l-secondary'}`}>
                <CardHeader className="p-4 pb-2">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-base font-semibold line-clamp-1" title={deadline.title}>{deadline.title}</CardTitle>
                    <span className="text-xs px-2 py-1 bg-muted rounded-md capitalize">{deadline.type.replace('_', ' ')}</span>
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                    <Calendar className="w-4 h-4" />
                    <span>{format(new Date(deadline.dueDate), 'MMM d, yyyy')}</span>
                  </div>
                  {deadline.country && (
                    <div className="mt-2 text-xs font-medium text-primary">
                      📍 {deadline.country}
                    </div>
                  )}
                </CardContent>
              </Card>
            </PuzzlePieceItem>
          ))
        ) : (
          <PuzzlePieceItem className="md:col-span-2 lg:col-span-3">
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
                <Calendar className="w-12 h-12 mb-4 text-muted" />
                <p>No upcoming deadlines. You're all caught up!</p>
              </CardContent>
            </Card>
          </PuzzlePieceItem>
        )}
      </PuzzleContainer>
    </div>
  );
}
