// components/checkout/TotalAmountCard.tsx
"use client";

interface TotalAmountCardProps {
  price: number;
}

export function TotalAmountCard({ price }: TotalAmountCardProps) {
  return (
    <div className="mb-6 rounded-3xl border border-border bg-card p-5 shadow-sm">
      <div className="flex justify-between items-center">
        <span className="font-bold text-sm text-muted-foreground uppercase tracking-wider">
          Total to pay
        </span>
        <span className="font-extrabold text-2xl text-primary tracking-tight">
          ₦{Number(price).toLocaleString()}
        </span>
      </div>
    </div>
  );
}
