function pdfHref(source) {
  return source?.pdf_path?.startsWith('/manual/') ? source.pdf_path : undefined;
}

export function AnswerText({ answer, sources = [] }) {
  return answer.split(/(\[\d+\])/g).map((part, index) => {
    const match = /^\[(\d+)\]$/.exec(part);
    const source = match && sources.find(item => item.id === Number(match[1]));
    const href = pdfHref(source);
    return href ? (
      <a key={index} href={href} target="_blank" rel="noopener noreferrer"
        aria-label={`Open ${source.manual}${source.page ? `, page ${source.page}` : ''} in a new tab`}
        className="text-blue-700 underline">{part}</a>
    ) : part;
  });
}

export default function AnswerSources({ answer, sources }) {
  if (!sources?.length) return null;

  const citations = new Set(Array.from(answer.matchAll(/\[(\d+)\]/g), match => Number(match[1])));
  const cited = sources.filter(source => citations.has(source.id));
  const other = sources.filter(source => !citations.has(source.id));

  function passage(source, index) {
    const number = source.id ?? index + 1;
    return (
      <div key={number} className="mt-2 rounded border border-gray-200 bg-gray-50 px-3 py-2">
        {pdfHref(source) ? (
          <a href={pdfHref(source)} target="_blank" rel="noopener noreferrer"
            className="text-sm font-medium text-blue-800 underline break-words">
            [{number}] {source.manual}{source.page ? ` · PDF p. ${source.page}` : ' · Open PDF'}
          </a>
        ) : <p className="text-sm font-medium">[{number}] {source.manual || 'Manual name unavailable'}</p>}
        <details>
        <summary className="cursor-pointer px-3 py-2 text-sm font-medium text-blue-800 break-words">
          View passage
        </summary>
        <blockquote className="border-t border-gray-200 px-3 py-2 text-sm whitespace-pre-wrap break-words">
          {source.content}
        </blockquote>
        </details>
      </div>
    );
  }

  return (
    <section aria-label="Answer sources" className="mt-3 border-t border-gray-200 pt-3">
      {cited.length > 0 && <h3 className="text-xs font-semibold text-gray-700">Cited passages</h3>}
      {cited.map(passage)}
      {other.length > 0 && (
        <details className="mt-2">
          <summary className="cursor-pointer text-xs font-medium text-gray-600">
            {cited.length ? 'Other passages sent to GPT' : 'Passages sent to GPT'} ({other.length})
          </summary>
          {other.map(passage)}
        </details>
      )}
    </section>
  );
}
