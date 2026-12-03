import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ManagementHeader } from '../components/ManagementHeader';
import { useApp } from '../context/AppContext';
import { Product } from '../data/products';

export const ProductManagement: React.FC = () => {
  const { products, createProduct, updateProduct, deleteProduct, refreshProducts } = useApp();

  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formCodigo, setFormCodigo] = useState('');
  const [formNombre, setFormNombre] = useState('');
  const [formDescripcion, setFormDescripcion] = useState('');
  const [formCategoria, setFormCategoria] = useState('');
  const [formMarca, setFormMarca] = useState('');
  const [formPrecio, setFormPrecio] = useState('');
  const [formStock, setFormStock] = useState('');
  const [formImagenUrl, setFormImagenUrl] = useState('/img/FiltroAceiteBoschPremium.jpg');
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    refreshProducts();
  }, []);

  const handleOpenNew = () => {
    setEditingProduct(null);
    setFormCodigo('');
    setFormNombre('');
    setFormDescripcion('');
    setFormCategoria('Repuestos');
    setFormMarca('');
    setFormPrecio('');
    setFormStock('10');
    setFormImagenUrl('/img/FiltroAceiteBoschPremium.jpg');
    setFormError(null);
    setShowModal(true);
  };

  const handleEdit = (item: Product) => {
    setEditingProduct(item);
    setFormCodigo(item.code);
    setFormNombre(item.name);
    setFormDescripcion(item.shortDesc);
    setFormCategoria(item.category);
    setFormMarca(item.brand || item.specs?.Marca || '');
    setFormPrecio(String(item.price));
    setFormStock(String(item.stock));
    setFormImagenUrl(item.image || '/img/FiltroAceiteBoschPremium.jpg');
    setFormError(null);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const precioNum = parseInt(formPrecio, 10);
    const stockNum = parseInt(formStock, 10);

    if (!formCodigo.trim() || !formNombre.trim()) {
      setFormError('El código y el nombre del repuesto son obligatorios.');
      return;
    }

    if (isNaN(precioNum) || precioNum <= 0) {
      setFormError('El precio debe ser un número entero mayor a 0.');
      return;
    }

    if (isNaN(stockNum) || stockNum < 0) {
      setFormError('El stock no puede ser negativo.');
      return;
    }

    if (formImagenUrl.trim().length > 300) {
      setFormError('La URL de la imagen no puede superar los 300 caracteres.');
      return;
    }

    const payload = {
      codigo: formCodigo.trim(),
      nombre: formNombre.trim(),
      descripcion: formDescripcion.trim(),
      precio: precioNum,
      stock: stockNum,
      categoria: formCategoria.trim() || 'Repuestos',
      marca: formMarca.trim() || 'Genérico',
      imagenUrl: formImagenUrl.trim() || '/img/FiltroAceiteBoschPremium.jpg',
    };

    setIsSaving(true);
    const res = editingProduct
      ? await updateProduct(editingProduct.id, payload)
      : await createProduct(payload);
    setIsSaving(false);

    if (!res.success) {
      setFormError(res.error || 'No se pudo guardar el producto.');
      return;
    }

    setShowModal(false);
  };

  const handleDelete = async (id: string) => {
    setActionError(null);
    const res = await deleteProduct(id);
    if (!res.success && res.error) {
      setActionError(res.error);
      return;
    }
    await refreshProducts();
  };

  return (
    <div className="flex-grow-1 mb-5">
      <ManagementHeader activeTab="productos" />

      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <h2 className="custom-title mb-0" id="titulo-productos">
            Catálogo de Repuestos
          </h2>
          <button className="btn btn-warning fw-bold" onClick={handleOpenNew}>
            <i className="bi bi-plus-circle-fill me-1"></i> Nuevo Producto
          </button>
        </div>

        {actionError && (
          <div className="alert alert-danger alert-dismissible fade show py-2 small mb-3" role="alert">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            {actionError}
            <button
              type="button"
              className="btn-close"
              onClick={() => setActionError(null)}
              aria-label="Cerrar"
            ></button>
          </div>
        )}

        {showModal && (
          <div className="card shadow-sm border-0 mb-4 p-4 bg-light">
            <h5 className="fw-bold mb-3">
              {editingProduct ? `Editar Repuesto (${editingProduct.code})` : 'Registrar Nuevo Repuesto'}
            </h5>

            {formError && (
              <div className="alert alert-danger py-2 small mb-3">
                <i className="bi bi-exclamation-triangle-fill me-2"></i>
                {formError}
              </div>
            )}

            <form onSubmit={handleSave}>
              <div className="row g-3">
                <div className="col-md-2">
                  <label className="form-label small fw-bold">Código</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={formCodigo}
                    placeholder="P-005"
                    onChange={(e) => setFormCodigo(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-bold">Nombre</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={formNombre}
                    placeholder="Ej: Bujía Iridium NGK"
                    onChange={(e) => setFormNombre(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold">Categoría</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={formCategoria}
                    placeholder="Filtros, Frenos, Aceites..."
                    onChange={(e) => setFormCategoria(e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold">Marca</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={formMarca}
                    placeholder="Bosch, Brembo, NGK..."
                    onChange={(e) => setFormMarca(e.target.value)}
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label small fw-bold">Precio (CLP)</label>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    value={formPrecio}
                    placeholder="15990"
                    min={1}
                    onChange={(e) => setFormPrecio(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label small fw-bold">Stock</label>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    value={formStock}
                    min={0}
                    onChange={(e) => setFormStock(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-bold">Descripción</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={formDescripcion}
                    placeholder="Descripción corta del repuesto"
                    onChange={(e) => setFormDescripcion(e.target.value)}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-bold">Ruta / URL Imagen</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={formImagenUrl}
                    maxLength={300}
                    placeholder="/img/FiltroAceiteBoschPremium.jpg"
                    onChange={(e) => setFormImagenUrl(e.target.value)}
                  />
                </div>
              </div>

              <div className="mt-3 d-flex gap-2 justify-content-end">
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-sm btn-success" disabled={isSaving}>
                  <i className="bi bi-check-circle me-1"></i> {isSaving ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="card shadow-sm border-0">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover table-striped mb-0 text-center align-middle">
                <thead className="table-dark">
                  <tr>
                    <th>Cod.</th>
                    <th>Imagen</th>
                    <th>Nombre y Descripción</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-muted py-4">
                        No hay productos registrados en la base de datos.
                      </td>
                    </tr>
                  ) : (
                    products.map((item) => (
                      <tr key={item.id}>
                        <td className="fw-bold">{item.code}</td>
                        <td style={{ width: '80px' }}>
                          <img
                            src={item.image}
                            className="img-fluid rounded bg-white p-1"
                            alt={item.name}
                            style={{ maxHeight: '50px' }}
                          />
                        </td>
                        <td className="text-start">
                          <strong>{item.name}</strong>
                          <br />
                          <span className="text-muted small">{item.shortDesc}</span>
                        </td>
                        <td>
                          <span className="badge rounded-pill bg-secondary">{item.category}</span>
                        </td>
                        <td className="fw-bold text-dark">{item.formattedPrice}</td>
                        <td>
                          <span
                            className={`badge rounded-pill ${
                              item.stock <= 0
                                ? 'bg-danger text-white'
                                : item.stock <= 5
                                ? 'bg-dark'
                                : item.stock <= 15
                                ? 'bg-warning text-dark'
                                : 'bg-secondary'
                            }`}
                          >
                            {item.stock <= 0 ? 'Agotado' : item.stock}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex justify-content-center gap-1 flex-wrap">
                            <Link
                              to={`/producto/${item.id}`}
                              className="btn btn-sm btn-outline-dark"
                            >
                              <i className="bi bi-eye me-1"></i> Detalle
                            </Link>
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => handleEdit(item)}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDelete(item.id)}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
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
