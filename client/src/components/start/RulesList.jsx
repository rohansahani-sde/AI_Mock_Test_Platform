export default function RulesList({ hasDsa }) {
  const rules = [
    'Timer is server-authoritative and continues running if you refresh or leave.',
    'Draft answers and code are saved in your browser and restored on reload.',
    'You can navigate between questions and change answers before submitting.',
    'No negative marking for incorrect or unanswered questions.',
    'Assessment auto-submits at time expiry; early submit is allowed anytime.',
  ];

  if (hasDsa) {
    rules.push(
      'Coding problems support Python, JavaScript, Java, and C++ (5s limit per run).'
    );
  }

  return (
    <section aria-label="Assessment rules" className="py-2 space-y-1.5">
      <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">Rules</h2>
      <ul className="list-disc pl-5 space-y-1 text-[13px] text-[var(--text-secondary)] leading-snug">
        {rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
    </section>
  );
}
