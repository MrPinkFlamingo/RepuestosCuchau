import React, { useState, useEffect } from 'react';
import { UserItem } from '../data/users';
import { ManagementHeader } from '../components/ManagementHeader';
import { useApp } from '../context/AppContext';
import {
  validarRUT,
  validarCorreo,
  validarContrasena,
  validarFechaNacimiento,
  validarTextoSimple,
} from '../utils/validations';

export const UserManagement: React.FC = () => {
  const { users, registerUser, updateUser, deleteUser, refreshUsers } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);

  const [formFirstName, setFormFirstName] = useState('');
  const [formLastName, setFormLastName] = useState('');
  const [formRut, setFormRut] = useState('');
  const [formBirthDate, setFormBirthDate] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formRole, setFormRole] = useState<'Administrador' | 'Vendedor' | 'Cliente'>('Cliente');
  const [formRegion, setFormRegion] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const citiesByRegion: Record<string, string[]> = {
    metropolitana: ['Santiago', 'Puente Alto', 'Maipú'],
    biobio: ['Concepción', 'Talcahuano', 'Los Ángeles'],
    araucania: ['Temuco', 'Villarrica', 'Pucón'],
  };

  useEffect(() => {
    refreshUsers();
  }, []);

  const handleBirthDateChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 8);
    let formatted = digits;
    if (digits.length >= 5) {
      formatted = `${digits.slice(0, 2)}-${digits.slice(2, 4)}-${digits.slice(4)}`;
    } else if (digits.length >= 3) {
      formatted = `${digits.slice(0, 2)}-${digits.slice(2)}`;
    }
    setFormBirthDate(formatted);
  };

  const handleRegionChange = (region: string) => {
    setFormRegion(region);
    setFormCity('');
  };

  const handleOpenNew = () => {
    setEditingUser(null);
    setFormFirstName('');
    setFormLastName('');
    setFormRut('');
    setFormBirthDate('');
    setFormEmail('');
    setFormPassword('');
    setFormRole('Cliente');
    setFormRegion('');
    setFormCity('');
    setFormAddress('');
    setFormError(null);
    setShowModal(true);
  };

  const handleEdit = (user: UserItem) => {
    setEditingUser(user);
    setFormFirstName(user.firstName || user.name);
    setFormLastName(user.apellidos || '');
    setFormRut(user.rut);
    setFormBirthDate(user.fechaNacimiento || '');
    setFormEmail(user.email);
    setFormPassword('');
    setFormRole(user.role);
    setFormRegion((user.region || '').toLowerCase());
    setFormCity((user.ciudad || '').toLowerCase());
    setFormAddress(user.direccion || '');
    setFormError(null);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!validarTextoSimple(formFirstName, 2)) {
      setFormError('El nombre debe tener al menos 2 caracteres y contener solo letras.');
      return;
    }

    if (!validarTextoSimple(formLastName, 2)) {
      setFormError('Los apellidos deben tener al menos 2 caracteres y contener solo letras.');
      return;
    }

    if (!validarRUT(formRut)) {
      setFormError('El RUT ingresado no es válido según el algoritmo chileno (Módulo 11).');
      return;
    }

    if (!validarFechaNacimiento(formBirthDate)) {
      setFormError('Fecha de nacimiento inválida (formato DD-MM-AAAA, mayor de 16 años).');
      return;
    }

    if (!validarCorreo(formEmail)) {
      setFormError('El correo debe pertenecer a @duoc.cl, @profesor.duoc.cl, @duocuc.cl, @cuchau.cl o @gmail.com.');
      return;
    }

    if (!editingUser || formPassword.trim()) {
      const passCheck = validarContrasena(formPassword);
      if (!passCheck.isValid) {
        setFormError(passCheck.message);
        return;
      }
    }

    if (!formRegion) {
      setFormError('Por favor, selecciona una región.');
      return;
    }

    if (!formCity) {
      setFormError('Por favor, selecciona una ciudad.');
      return;
    }

    if (formAddress.trim().length < 5) {
      setFormError('Ingresa una dirección con al menos 5 caracteres.');
      return;
    }

    const cleanEmail = formEmail.trim().toLowerCase();
    setIsSaving(true);

    if (editingUser) {
      const res = await updateUser({
        ...editingUser,
        firstName: formFirstName.trim(),
        name: `${formFirstName.trim()} ${formLastName.trim()}`,
        apellidos: formLastName.trim(),
        fechaNacimiento: formBirthDate.trim(),
        rut: formRut.trim(),
        email: cleanEmail,
        password: formPassword.trim() ? formPassword : undefined,
        role: formRole,
        region: formRegion,
        ciudad: formCity,
        direccion: formAddress.trim(),
      });
      setIsSaving(false);
      if (!res.success) {
        setFormError(res.error || 'No se pudo actualizar el usuario.');
        return;
      }
    } else {
      if (users.some((u) => u.email.trim().toLowerCase() === cleanEmail)) {
        setIsSaving(false);
        setFormError('Ya existe un usuario con este correo electrónico.');
        return;
      }

      const res = await registerUser({
        name: formFirstName.trim(),
        apellidos: formLastName.trim(),
        fechaNacimiento: formBirthDate.trim(),
        rut: formRut.trim(),
        email: cleanEmail,
        password: formPassword,
        role: formRole,
        status: 'Activo',
        region: formRegion,
        ciudad: formCity,
        direccion: formAddress.trim(),
      });
      setIsSaving(false);
      if (!res.success) {
        setFormError(res.error || 'No se pudo registrar el usuario.');
        return;
      }
    }
    setShowModal(false);
  };

  const toggleStatus = async (user: UserItem) => {
    await updateUser({
      ...user,
      status: user.status === 'Activo' ? 'Inactivo' : 'Activo',
    });
  };

  const handleDelete = async (id: string) => {
    await deleteUser(id);
  };

  return (
    <div className="flex-grow-1 mb-5">
      <ManagementHeader activeTab="usuarios" />

      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <h2 className="custom-title mb-0">Gestión de Usuarios Registrados</h2>
          <button className="btn btn-warning fw-bold" onClick={handleOpenNew}>
            <i className="bi bi-person-plus-fill me-1"></i> Nuevo Usuario
          </button>
        </div>

        {/* Formulario completo igual que Registro */}
        {showModal && (
          <div className="card shadow-sm border-0 mb-4 p-4 bg-light">
            <h5 className="fw-bold mb-3">
              {editingUser ? `Editar Usuario (#${editingUser.id})` : 'Registrar Nuevo Usuario'}
            </h5>

            {formError && (
              <div className="alert alert-danger py-2 small mb-3">
                <i className="bi bi-exclamation-triangle-fill me-2"></i>
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} noValidate>
              <div className="row g-3">
                <div className="col-md-3">
                  <label className="form-label small fw-bold">Nombres</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={formFirstName}
                    placeholder="Ej: Juan Andrés"
                    maxLength={50}
                    onChange={(e) => setFormFirstName(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold">Apellidos</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={formLastName}
                    placeholder="Ej: Pérez Silva"
                    maxLength={100}
                    onChange={(e) => setFormLastName(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold">RUT (Run)</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={formRut}
                    placeholder="Ej. 12.345.678-5"
                    onChange={(e) => setFormRut(e.target.value)}
                    disabled={Boolean(editingUser)}
                    required
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold">Fecha de Nacimiento</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={formBirthDate}
                    placeholder="DD-MM-AAAA"
                    maxLength={10}
                    onChange={(e) => handleBirthDateChange(e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-bold">Correo Electrónico</label>
                  <input
                    type="email"
                    className="form-control form-control-sm"
                    value={formEmail}
                    placeholder="ejemplo@duoc.cl"
                    maxLength={100}
                    onChange={(e) => setFormEmail(e.target.value)}
                    disabled={Boolean(editingUser)}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-bold">
                    {editingUser ? 'Nueva Contraseña (opcional)' : 'Contraseña'}
                  </label>
                  <input
                    type="password"
                    className="form-control form-control-sm"
                    value={formPassword}
                    placeholder={
                      editingUser ? 'Dejar vacío para mantener' : 'Mín. 6 chars, letra y número'
                    }
                    onChange={(e) => setFormPassword(e.target.value)}
                    required={!editingUser}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-bold">Rol</label>
                  <select
                    className="form-select form-select-sm"
                    value={formRole}
                    onChange={(e) =>
                      setFormRole(e.target.value as 'Administrador' | 'Vendedor' | 'Cliente')
                    }
                  >
                    <option value="Cliente">Cliente</option>
                    <option value="Vendedor">Vendedor</option>
                    <option value="Administrador">Administrador</option>
                  </select>
                </div>

                <div className="col-md-3">
                  <label className="form-label small fw-bold">Región</label>
                  <select
                    className="form-select form-select-sm"
                    value={formRegion}
                    onChange={(e) => handleRegionChange(e.target.value)}
                    required
                  >
                    <option value="" disabled>
                      Selecciona región...
                    </option>
                    <option value="metropolitana">Región Metropolitana</option>
                    <option value="biobio">Región del Bío Bío</option>
                    <option value="araucania">Región de La Araucanía</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold">Ciudad</label>
                  <select
                    className="form-select form-select-sm"
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    disabled={!formRegion}
                    required
                  >
                    <option value="" disabled>
                      Selecciona ciudad...
                    </option>
                    {formRegion &&
                      citiesByRegion[formRegion]?.map((c) => (
                        <option key={c} value={c.toLowerCase()}>
                          {c}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Dirección exacta</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={formAddress}
                    maxLength={300}
                    placeholder="Ej: Av. Los Motores 1024, Depto 302..."
                    onChange={(e) => setFormAddress(e.target.value)}
                    required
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
                    <th>ID</th>
                    <th>Nombre Completo</th>
                    <th>RUT</th>
                    <th>Fecha Nac.</th>
                    <th>Correo Electrónico</th>
                    <th>Ubicación</th>
                    <th>Rol</th>
                    <th>Estado</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="text-muted py-4">
                        No hay usuarios registrados en la base de datos.
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u.id}>
                        <td className="fw-bold">{u.id}</td>
                        <td>{u.name}</td>
                        <td>{u.rut}</td>
                        <td>{u.fechaNacimiento || '-'}</td>
                        <td>{u.email}</td>
                        <td className="small">
                          {u.ciudad || u.region
                            ? `${u.ciudad || ''} (${u.region || ''})`
                            : '-'}
                        </td>
                        <td>
                          <span
                            className={`badge rounded-pill ${
                              u.role === 'Administrador'
                                ? 'bg-dark'
                                : u.role === 'Vendedor'
                                ? 'bg-warning text-dark'
                                : 'bg-secondary'
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td>
                          <button
                            onClick={() => toggleStatus(u)}
                            className={`badge rounded-pill border-0 ${
                              u.status === 'Activo' ? 'bg-success text-white' : 'bg-secondary text-white'
                            }`}
                            style={{ cursor: 'pointer' }}
                            title="Click para cambiar estado"
                          >
                            {u.status}
                          </button>
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-dark"
                            onClick={() => handleEdit(u)}
                          >
                            <i className="bi bi-pencil me-1"></i> Editar
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger ms-2"
                            onClick={() => handleDelete(u.id)}
                          >
                            <i className="bi bi-trash me-1"></i> Borrar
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
