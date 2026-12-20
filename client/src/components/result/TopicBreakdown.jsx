export default function TopicBreakdown({ topics = [], weakestTopic = null }) {
  if (!topics || topics.length === 0) return null;

  return (
    <section
      aria-label="Topic breakdown"
      className="result-surface p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">Topic Breakdown</h2>
        {weakestTopic && (
          <p className="text-xs text-slate-600">
            Focus area: revise <span className="font-semibold text-slate-900">{weakestTopic.topic}</span> ({weakestTopic.accuracy}% accuracy).
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
        {topics.map((item) => {
          const isWeakest = weakestTopic && item.topic === weakestTopic.topic;
          const barColor =
            item.accuracy >= 70
              ? 'bg-emerald-600'
              : item.accuracy >= 40
              ? 'bg-[#0052FF]'
              : 'bg-rose-600';

          return (
            <div key={item.topic} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className={`font-medium ${isWeakest ? 'text-slate-900' : 'text-slate-700'}`}>
                  {item.topic}
                </span>
                <span className="font-mono-nolig text-slate-600">
                  {item.correct}/{item.total} ({item.accuracy}%)
                </span>
              </div>
              <div
                className="h-2 w-full rounded-full bg-slate-100 overflow-hidden"
                role="progressbar"
                aria-valuenow={item.accuracy}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${item.topic} accuracy ${item.accuracy}%`}
              >
                <div
                  className={`h-full rounded-full ${barColor}`}
                  style={{ width: `${item.accuracy}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
