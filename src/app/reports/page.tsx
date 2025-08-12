import FinancialReports from '@/components/FinancialReports';

export default function ReportsPage() {
  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Financial Reports</h1>
        <p className="text-muted-foreground">
          Analyze your financial data with detailed charts and insights
        </p>
      </div>
      <FinancialReports />
    </div>
  );
}