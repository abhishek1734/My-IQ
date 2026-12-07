export function FAQ() {
  const items = [
    ['What does the assessment measure?', 'The practice assessment includes questions in logic, patterns, spatial reasoning, working memory, verbal reasoning, and numerical reasoning.'],
    ['How long does it take?', 'Allow about five minutes. There is no overall time limit. Memory sequences are shown briefly, with an option to keep them visible.'],
    ['Is this a professional IQ test?', 'This is a practice assessment. Your result shows correct answers for this question set and cannot establish an IQ score or diagnosis.'],
    ['Can I access my results later?', 'Your guest results remain in the same browser until you clear them or clear browser storage.'],
    ['How do I manage my subscription?', 'Membership availability and cancellation details are on the pricing and subscription policy pages.'],
  ];
  return <div className="faq">
    {items.map(([question, answer]) => <details key={question}>
      <summary>{question}</summary>
      <div className="faq-answer"><p>{answer}</p></div>
    </details>)}
  </div>;
}
