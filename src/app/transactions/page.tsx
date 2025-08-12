import TransactionManager from '@/components/TransactionManager';

export default function TransactionsPage() {
  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
        <p className="text-muted-foreground">
          Manage and track all your financial transactions
        </p>
      </div>
      <TransactionManager />
    </div>
  );
}