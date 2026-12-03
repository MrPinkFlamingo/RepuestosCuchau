export interface UserItem {
  id: string;
  name: string;
  firstName?: string;
  apellidos?: string;
  fechaNacimiento?: string;
  rut: string;
  email: string;
  password?: string;
  role: 'Administrador' | 'Vendedor' | 'Cliente';
  status: 'Activo' | 'Inactivo';
  region?: string;
  ciudad?: string;
  direccion?: string;
  token?: string;
  roles?: string[];
}
