import type { Progress } from '../engine/progress';

export function AllDone({ progress }: { progress: Progress }) {
  return (
    <main className="result">
      <div className="result-card pass">
        <p className="result-score">{progress.totalXp} XP</p>
        <h1>You finished every lesson, {progress.learnerName}!</h1>
        <p className="result-pct">New lessons are coming soon.</p>
      </div>
    </main>
  );
}
