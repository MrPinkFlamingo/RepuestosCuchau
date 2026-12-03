export interface OrderDetailItem {
  id?: number;
  productoId?: number | null;
  codigoProducto: string;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface OrderItem {
  id: string;
  dbId?: number;
  date: string;
  usuarioId?: number | null;
  customer: string;
  rut: string;
  total: number;
  formattedTotal: string;
  status: 'Completada' | 'Cancelada' | 'Pendiente';
  detalles: OrderDetailItem[];
}
