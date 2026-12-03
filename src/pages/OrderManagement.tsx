import React, { useState, useEffect } from 'react';
import { OrderItem } from '../data/orders';
import { ManagementHeader } from '../components/ManagementHeader';
import { useApp } from '../context/AppContext';
import { formatCLP } from '../utils/validations';

export const OrderManagement: React.FC = () => {
  const { orders, refreshOrders, updateOrderStatus } = useApp();
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);

  useEffect(() => {
    refreshOrders();
  }, []);

  const handleStatusChange = async (
    order: OrderItem,
    nuevoEstado: 'Pendiente' | 'Completada' | 'Cancelada'
  ) => {
    if (!order.dbId) return;
    const res = await updateOrderStatus(order.dbId, nuevoEstado);
    if (res.success && selectedOrder?.dbId === order.dbId) {
      setSelectedOrder({ ...selectedOrder, status: nuevoEstado });
    }
  };

  return (
    <div className="flex-grow-1 mb-5">
      <ManagementHeader activeTab="ordenes" />

      <div className="container">
        <h2 className="mb-4 custom-title" id="titulo-ordenes">
          Órdenes de Compra Generadas
        </h2>

        {selectedOrder && (
          <div className="card shadow-sm border-info mb-4">
            <div className="card-header bg-info bg-opacity-10 d-flex justify-content-between align-items-center">
              <h5 className="mb-0 fw-bold">
                <i className="bi bi-info-circle-fill text-info me-2"></i>
                Detalle de Orden: {selectedOrder.id}
              </h5>
              <button
                type="button"
                className="btn-close"
                onClick={() => setSelectedOrder(null)}
                aria-label="Cerrar"
              ></button>
            </div>
            <div className="card-body">
              <div className="row mb-3">
                <div className="col-md-6">
                  <p className="mb-1">
                    <strong>Comprador:</strong> {selectedOrder.customer}
                  </p>
                  <p className="mb-1">
                    <strong>RUT Cliente:</strong> {selectedOrder.rut}
                  </p>
                </div>
                <div className="col-md-6">
                  <p className="mb-1">
                    <strong>Fecha:</strong> {selectedOrder.date} | <strong>Total:</strong>{' '}
                    {selectedOrder.formattedTotal}
                  </p>
                  <p className="mb-0">
                    <strong>Estado actual:</strong>{' '}
                    <span
                      className={`badge rounded-pill ${
                        selectedOrder.status === 'Completada'
                          ? 'bg-success'
                          : selectedOrder.status === 'Pendiente'
                          ? 'bg-warning text-dark'
                          : 'bg-danger'
                      }`}
                    >
                      {selectedOrder.status}
                    </span>
                  </p>
                </div>
              </div>

              <h6 className="fw-bold mb-2">Productos comprados en esta orden:</h6>
              {selectedOrder.detalles && selectedOrder.detalles.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-sm table-bordered mb-0 align-middle text-center">
                    <thead className="table-light">
                      <tr>
                        <th>Código</th>
                        <th className="text-start">Producto</th>
                        <th>Cantidad</th>
                        <th>Precio Unitario</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.detalles.map((det, idx) => (
                        <tr key={det.id ?? idx}>
                          <td className="fw-bold">{det.codigoProducto || '-'}</td>
                          <td className="text-start">{det.nombreProducto}</td>
                          <td>{det.cantidad}</td>
                          <td>{formatCLP(det.precioUnitario)}</td>
                          <td className="fw-bold">{formatCLP(det.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-muted small mb-0">Sin líneas de detalle registradas.</p>
              )}
            </div>
          </div>
        )}

        <div className="card shadow-sm border-0">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover table-striped mb-0 text-center align-middle">
                <thead className="table-dark">
                  <tr>
                    <th>N° Orden</th>
                    <th>Fecha</th>
                    <th>Cliente</th>
                    <th>RUT Cliente</th>
                    <th>Total</th>
                    <th>Estado</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-muted py-4">
                        No hay órdenes registradas en la base de datos.
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr key={order.dbId ?? order.id}>
                        <td className="fw-bold">{order.id}</td>
                        <td>{order.date}</td>
                        <td>{order.customer}</td>
                        <td>{order.rut}</td>
                        <td className="fw-bold text-dark">{order.formattedTotal}</td>
                        <td>
                          <select
                            className="form-select form-select-sm d-inline-block w-auto"
                            value={order.status}
                            onChange={(e) =>
                              handleStatusChange(
                                order,
                                e.target.value as 'Pendiente' | 'Completada' | 'Cancelada'
                              )
                            }
                          >
                            <option value="Pendiente">Pendiente</option>
                            <option value="Completada">Completada</option>
                            <option value="Cancelada">Cancelada</option>
                          </select>
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-dark"
                            onClick={() => setSelectedOrder(order)}
                          >
                            <i className="bi bi-file-text me-1"></i> Detalle
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
