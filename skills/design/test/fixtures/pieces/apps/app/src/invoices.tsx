import { EmptyState, Dialog } from '@ui';
export function InvoicesEmptyState() { return <EmptyState />; }
function ReportEmptyState() { return <div className="empty" />; }
export function Page() { return <><InvoicesEmptyState /><ReportEmptyState /><Dialog /></>; }
