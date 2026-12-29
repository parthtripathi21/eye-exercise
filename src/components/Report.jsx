import { useEffect, useRef } from 'react';
import { reportText } from '../session.js';

export default function Report({ report, onClose, onAgain }) {
  const ref = useRef(null);
  useEffect(() => ref.current.showModal(), []);

  const download = () => {
    const url = URL.createObjectURL(new Blob([reportText(report)], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `exercise-report-${report.finishedAt.toISOString().slice(0, 16).replace(/[:T]/g, '-')}.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <dialog ref={ref} className="report" onClose={onClose} aria-label="Session report">
      <pre>{reportText(report)}</pre>
      <p>Reports are not saved. Download this one if you want to keep it.</p>
      <div className="actions">
        <button className="primary" onClick={download}>Download</button>
        <button onClick={() => window.print()}>Print</button>
        <button onClick={onAgain}>Do again</button>
        <button onClick={onClose}>Close</button>
      </div>
    </dialog>
  );
}
