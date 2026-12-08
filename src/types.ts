// Datové typy aplikace. Součty se neukládají, vždy se počítají z položek.

export interface Client {
  id: string;
  name: string;
  ico: string;
  address: string;
}

export interface InvoiceItem {
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  number: string;
  clientId: string;
  issueDate: string; // RRRR-MM-DD
  dueDate: string; // RRRR-MM-DD
  items: InvoiceItem[];
  paid: boolean;
}
