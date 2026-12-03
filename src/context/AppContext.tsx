import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserItem } from '../data/users';
import { Product } from '../data/products';
import { OrderItem } from '../data/orders';

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ProductPayload {
  codigo: string;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  categoria: string;
  marca: string;
  imagenUrl: string;
}

interface ActionResult {
  success: boolean;
  error?: string;
  message?: string;
}

interface AppContextType {
  // Autenticación y Usuarios (ms-usuarios:8085 + ms-productos:8084/api/auth)
  users: UserItem[];
  currentUser: UserItem | null;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  registerUser: (newUser: Omit<UserItem, 'id'> & { id?: string }) => Promise<ActionResult>;
  updateUser: (updatedUser: UserItem) => Promise<ActionResult>;
  deleteUser: (id: string) => Promise<ActionResult>;
  refreshUsers: () => Promise<void>;

  // Productos y Stock en vivo (ms-productos:8084)
  products: Product[];
  getProductById: (id: string) => Product | undefined;
  createProduct: (dto: ProductPayload) => Promise<ActionResult>;
  updateProduct: (id: string, dto: ProductPayload) => Promise<ActionResult>;
  deleteProduct: (id: string) => Promise<ActionResult>;
  refreshProducts: () => Promise<void>;

  // Órdenes de Compra (ms-ordenes:8082)
  orders: OrderItem[];
  refreshOrders: () => Promise<void>;
  updateOrderStatus: (dbId: number, estado: 'Pendiente' | 'Completada' | 'Cancelada') => Promise<ActionResult>;

  // Carrito de compras con ID por usuario
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => { success: boolean; message?: string };
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  checkout: () => Promise<{ success: boolean; message?: string }>;
  cartCount: number;
  cartTotal: number;
}

const API_PRODUCTOS = 'http://localhost:8084/api/productos';
const API_AUTH = 'http://localhost:8084/api/auth';
const API_USUARIOS = 'http://localhost:8085/api/usuarios';
const API_ORDENES = 'http://localhost:8082/api/ordenes';

const AppContext = createContext<AppContextType | undefined>(undefined);

const mapearRolDesdeBackend = (rol?: string): 'Administrador' | 'Vendedor' | 'Cliente' => {
  const val = (rol || '').trim().toLowerCase();
  if (val === 'admin' || val === 'administrador' || val === 'role_admin') return 'Administrador';
  if (val === 'vendedor') return 'Vendedor';
  return 'Cliente';
};

const mapearUsuarioBackend = (u: any): UserItem => ({
  id: String(u.id),
  firstName: u.nombre || '',
  name: `${u.nombre || ''}${u.apellidos && u.apellidos !== '-' ? ' ' + u.apellidos : ''}`.trim(),
  apellidos: u.apellidos && u.apellidos !== '-' ? u.apellidos : '',
  fechaNacimiento: u.fechaNacimiento || '',
  rut: u.rut || '',
  email: u.correo || '',
  role: mapearRolDesdeBackend(u.rol),
  status: (u.estado || '').toLowerCase() === 'inactivo' ? 'Inactivo' : 'Activo',
  region: u.region || '',
  ciudad: u.ciudad || '',
  direccion: u.direccion || '',
});

const mapearProductoBackend = (item: any): Product => ({
  id: String(item.id),
  code: item.codigo,
  name: item.nombre,
  shortDesc: item.descripcion || '',
  fullDesc: item.descripcion || '',
  category: item.categoria || 'Repuestos',
  brand: item.marca || 'Genérico',
  price: Number(item.precio) || 0,
  formattedPrice: `$${Number(item.precio || 0).toLocaleString('es-CL')}`,
  stock: Number(item.stock) || 0,
  image: item.imagenUrl || '/img/FiltroAceiteBoschPremium.jpg',
  featured: true,
  specs: {
    Marca: item.marca || 'Genérico',
    Código: item.codigo,
    Estado: item.estado || 'Disponible',
  },
});

const mapearOrdenBackend = (o: any): OrderItem => ({
  id: o.numeroOrden || `ORD-${o.id}`,
  dbId: o.id,
  date: o.fecha || '',
  usuarioId: o.usuarioId ?? null,
  customer: o.cliente || '',
  rut: o.rut || o.rutCliente || '',
  total: Number(o.total) || 0,
  formattedTotal: `$${Number(o.total || 0).toLocaleString('es-CL')}`,
  status: (o.estado as 'Completada' | 'Cancelada' | 'Pendiente') || 'Pendiente',
  detalles: Array.isArray(o.detalles) ? o.detalles : [],
});

const separarNombreApellidos = (nombreCompleto: string, apellidosExplicit?: string) => {
  const limpio = nombreCompleto.trim();
  if (apellidosExplicit && apellidosExplicit.trim()) {
    return { nombre: limpio, apellidos: apellidosExplicit.trim() };
  }
  const idx = limpio.indexOf(' ');
  if (idx === -1) {
    return { nombre: limpio, apellidos: '-' };
  }
  return {
    nombre: limpio.slice(0, idx).trim(),
    apellidos: limpio.slice(idx + 1).trim() || '-',
  };
};

const leerErrorBackend = async (res: Response, fallback: string): Promise<string> => {
  try {
    const data = await res.json();
    if (data?.message && !String(data.message).includes('No message available')) {
      return String(data.message);
    }
    if (data?.error) return String(data.error);
  } catch {
    // Respuesta sin JSON legible
  }
  return fallback;
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);

  const [currentUser, setCurrentUser] = useState<UserItem | null>(() => {
    try {
      const savedUser = localStorage.getItem('cuchau_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const refreshProducts = async () => {
    try {
      const res = await fetch(API_PRODUCTOS);
      if (!res.ok) throw new Error('Error al consultar ms-productos');
      const datos = await res.json();
      setProducts(Array.isArray(datos) ? datos.map(mapearProductoBackend) : []);
    } catch (err) {
      console.error('Error cargando productos desde PostgreSQL:', err);
    }
  };

  const refreshUsers = async () => {
    try {
      const res = await fetch(API_USUARIOS);
      if (!res.ok) throw new Error('Error al consultar ms-usuarios');
      const datos = await res.json();
      setUsers(Array.isArray(datos) ? datos.map(mapearUsuarioBackend) : []);
    } catch (err) {
      console.error('Error cargando usuarios desde PostgreSQL:', err);
    }
  };

  const refreshOrders = async () => {
    try {
      const res = await fetch(API_ORDENES);
      if (!res.ok) throw new Error('Error al consultar ms-ordenes');
      const datos = await res.json();
      const ordenesMapeadas = Array.isArray(datos) ? datos.map(mapearOrdenBackend) : [];
      setOrders(ordenesMapeadas.reverse());
    } catch (err) {
      console.error('Error cargando órdenes desde PostgreSQL:', err);
    }
  };

  useEffect(() => {
    refreshProducts();
    refreshUsers();
    refreshOrders();
  }, []);

  const [userCarts, setUserCarts] = useState<Record<string, CartItem[]>>({});
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  const activeUserId = currentUser ? currentUser.id : 'guest';
  const cart = userCarts[activeUserId] || [];

  const getProductById = (id: string): Product | undefined => {
    return products.find(
      (p) => p.id === id || p.code.toLowerCase() === id.toLowerCase()
    );
  };

  // Iniciar sesión contra ms-productos (JWT Admin) o ms-usuarios (PostgreSQL)
  const login = async (email: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();

    // 1. Intentar autenticar contra ms-productos (/api/auth/login -> JWT para Admin/Productos)
    try {
      const response = await fetch(`${API_AUTH}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo: cleanEmail, password: pass }),
      });

      if (response.ok) {
        const data = await response.json();
        const loggedUser: UserItem = {
          id: data.correo,
          name: data.nombre,
          rut: '11111111-1',
          email: data.correo,
          role: data.roles?.includes('ROLE_ADMIN') ? 'Administrador' : 'Cliente',
          status: 'Activo',
          token: data.token,
          roles: data.roles,
        };

        localStorage.setItem('cuchau_token', data.token);
        localStorage.setItem('cuchau_user', JSON.stringify(loggedUser));
        setCurrentUser(loggedUser);
        return { success: true };
      }
    } catch (error) {
      console.warn('ms-productos auth no disponible o usuario no pertenece a ms-productos:', error);
    }

    // 2. Autenticar contra ms-usuarios (puerto 8085 -> clientes/vendedores/admins registrados)
    try {
      const response = await fetch(`${API_USUARIOS}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo: cleanEmail, contrasena: pass }),
      });

      if (response.ok) {
        const data = await response.json();
        const loggedUser = mapearUsuarioBackend(data);
        if (loggedUser.status === 'Inactivo') {
          return {
            success: false,
            error: 'Esta cuenta se encuentra desactivada. Comunícate con administración.',
          };
        }

        localStorage.removeItem('cuchau_token');
        localStorage.setItem('cuchau_user', JSON.stringify(loggedUser));
        setCurrentUser(loggedUser);
        return { success: true };
      }

      const conocido = users.find((u) => u.email.trim().toLowerCase() === cleanEmail);
      if (conocido && conocido.status === 'Inactivo') {
        return {
          success: false,
          error: 'Esta cuenta se encuentra desactivada. Comunícate con administración.',
        };
      }

      const backendErr = await leerErrorBackend(
        response,
        conocido
          ? 'La contraseña ingresada es incorrecta. Inténtalo nuevamente.'
          : 'Correo o contraseña incorrectos en la base de datos.'
      );
      return { success: false, error: backendErr };
    } catch (error) {
      console.error('Error conectando con ms-usuarios:', error);
      return {
        success: false,
        error: 'No se pudo conectar con el servidor de usuarios (puerto 8085). Verifica Docker.',
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('cuchau_token');
    localStorage.removeItem('cuchau_user');
    setCurrentUser(null);
  };

  const registerUser = async (newUser: Omit<UserItem, 'id'> & { id?: string }): Promise<ActionResult> => {
    const { nombre, apellidos } = separarNombreApellidos(newUser.name, newUser.apellidos);

    try {
      const response = await fetch(`${API_USUARIOS}/registro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rut: newUser.rut.trim(),
          nombre,
          apellidos,
          fechaNacimiento: newUser.fechaNacimiento || '',
          correo: newUser.email.trim().toLowerCase(),
          contrasena: newUser.password || '1',
          rol: newUser.role || 'Cliente',
          estado: newUser.status || 'Activo',
          region: newUser.region || '',
          ciudad: newUser.ciudad || '',
          direccion: newUser.direccion || '',
        }),
      });

      if (!response.ok) {
        const msg = await leerErrorBackend(
          response,
          'No se pudo registrar el usuario. Verifica que el RUT o correo no estén repetidos.'
        );
        return { success: false, error: msg };
      }

      const created = await response.json();
      const mapped = mapearUsuarioBackend(created);
      setUsers((prev) => [...prev, mapped]);
      return { success: true };
    } catch (err) {
      console.error('Error registrando usuario:', err);
      return {
        success: false,
        error: 'No se pudo conectar con ms-usuarios (puerto 8085).',
      };
    }
  };

  const updateUser = async (updatedUser: UserItem): Promise<ActionResult> => {
    const { nombre, apellidos } = separarNombreApellidos(
      updatedUser.firstName || updatedUser.name,
      updatedUser.apellidos
    );

    try {
      const bodyPayload: Record<string, any> = {
        nombre,
        apellidos,
        fechaNacimiento: updatedUser.fechaNacimiento || '',
        region: updatedUser.region || '',
        ciudad: updatedUser.ciudad || '',
        direccion: updatedUser.direccion || '',
        rol: updatedUser.role,
        estado: updatedUser.status,
      };
      if (updatedUser.password && updatedUser.password.trim()) {
        bodyPayload.contrasena = updatedUser.password;
      }

      const response = await fetch(`${API_USUARIOS}/${updatedUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload),
      });

      if (!response.ok) {
        const msg = await leerErrorBackend(response, 'No se pudo actualizar el usuario en la base de datos.');
        return { success: false, error: msg };
      }

      const saved = await response.json();
      const mapped = mapearUsuarioBackend(saved);
      setUsers((prev) => prev.map((u) => (u.id === mapped.id ? mapped : u)));

      if (currentUser?.id === mapped.id) {
        const refreshedSession = { ...currentUser, ...mapped };
        localStorage.setItem('cuchau_user', JSON.stringify(refreshedSession));
        setCurrentUser(refreshedSession);
      }

      return { success: true };
    } catch (err) {
      console.error('Error actualizando usuario:', err);
      return { success: false, error: 'Error de conexión con ms-usuarios (puerto 8085).' };
    }
  };

  const deleteUser = async (id: string): Promise<ActionResult> => {
    try {
      const response = await fetch(`${API_USUARIOS}/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const msg = await leerErrorBackend(response, 'No se pudo eliminar el usuario.');
        return { success: false, error: msg };
      }

      setUsers((prev) => prev.filter((u) => u.id !== id));
      if (currentUser?.id === id) {
        logout();
      }
      return { success: true };
    } catch (err) {
      console.error('Error eliminando usuario:', err);
      return { success: false, error: 'Error de conexión con ms-usuarios (puerto 8085).' };
    }
  };

  const getToken = () => currentUser?.token || localStorage.getItem('cuchau_token') || '';

  const createProduct = async (dto: ProductPayload): Promise<ActionResult> => {
    const token = getToken();
    try {
      const response = await fetch(API_PRODUCTOS, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(dto),
      });

      if (response.status === 401 || response.status === 403) {
        return {
          success: false,
          error:
            'Tu sesión no tiene token JWT de Administrador en ms-productos. Inicia sesión con admin@cuchau.cl para crear productos.',
        };
      }

      if (!response.ok) {
        const msg = await leerErrorBackend(
          response,
          'No se pudo crear el producto. Revisa que el código no esté repetido.'
        );
        return { success: false, error: msg };
      }

      const created = await response.json();
      setProducts((prev) => [...prev, mapearProductoBackend(created)]);
      return { success: true };
    } catch (err) {
      console.error('Error creando producto:', err);
      return { success: false, error: 'Error de conexión con ms-productos (puerto 8084).' };
    }
  };

  const updateProduct = async (id: string, dto: ProductPayload): Promise<ActionResult> => {
    const token = getToken();
    try {
      const response = await fetch(`${API_PRODUCTOS}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(dto),
      });

      if (response.status === 401 || response.status === 403) {
        return {
          success: false,
          error:
            'Tu sesión no tiene token JWT de Administrador en ms-productos. Inicia sesión con admin@cuchau.cl para editar productos.',
        };
      }

      if (!response.ok) {
        const msg = await leerErrorBackend(response, 'No se pudo actualizar el producto.');
        return { success: false, error: msg };
      }

      const updated = await response.json();
      const mapped = mapearProductoBackend(updated);
      setProducts((prev) => prev.map((p) => (p.id === mapped.id ? mapped : p)));
      return { success: true };
    } catch (err) {
      console.error('Error actualizando producto:', err);
      return { success: false, error: 'Error de conexión con ms-productos (puerto 8084).' };
    }
  };

  const deleteProduct = async (id: string): Promise<ActionResult> => {
    const token = getToken();
    try {
      const response = await fetch(`${API_PRODUCTOS}/${id}`, {
        method: 'DELETE',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (response.status === 401 || response.status === 403) {
        return {
          success: false,
          error:
            'Tu sesión no tiene token JWT de Administrador en ms-productos. Inicia sesión con admin@cuchau.cl para eliminar productos.',
        };
      }

      if (!response.ok) {
        const msg = await leerErrorBackend(response, 'No se pudo eliminar el producto.');
        return { success: false, error: msg };
      }

      setProducts((prev) => prev.filter((p) => p.id !== id));
      return { success: true };
    } catch (err) {
      console.error('Error eliminando producto:', err);
      return { success: false, error: 'Error de conexión con ms-productos (puerto 8084).' };
    }
  };

  const updateOrderStatus = async (
    dbId: number,
    estado: 'Pendiente' | 'Completada' | 'Cancelada'
  ): Promise<ActionResult> => {
    try {
      const response = await fetch(`${API_ORDENES}/${dbId}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado }),
      });

      if (!response.ok) {
        const msg = await leerErrorBackend(response, 'No se pudo actualizar el estado de la orden.');
        return { success: false, error: msg };
      }

      const updated = await response.json();
      const mapped = mapearOrdenBackend(updated);
      setOrders((prev) => prev.map((o) => (o.dbId === mapped.dbId ? mapped : o)));
      return { success: true };
    } catch (err) {
      console.error('Error cambiando estado de orden:', err);
      return { success: false, error: 'Error de conexión con ms-ordenes (puerto 8082).' };
    }
  };

  // Carrito de compras con control estricto de Stock
  const addToCart = (product: Product, quantity: number = 1): { success: boolean; message?: string } => {
    const liveProduct = products.find((p) => p.id === product.id) || product;

    if (liveProduct.stock <= 0) {
      return { success: false, message: `El producto "${liveProduct.name}" se encuentra agotado.` };
    }

    const currentCart = userCarts[activeUserId] || [];
    const existingItem = currentCart.find((item) => item.product.id === product.id);
    const currentQtyInCart = existingItem ? existingItem.quantity : 0;

    if (currentQtyInCart >= liveProduct.stock) {
      return {
        success: false,
        message: `Ya tienes en tu carrito el stock máximo disponible (${liveProduct.stock} unid.) de este producto.`,
      };
    }

    const newQty = Math.min(currentQtyInCart + quantity, liveProduct.stock);

    setUserCarts((prev) => {
      const userList = prev[activeUserId] || [];
      const exists = userList.find((item) => item.product.id === product.id);

      const updatedList = exists
        ? userList.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: newQty, product: liveProduct }
              : item
          )
        : [...userList, { product: liveProduct, quantity: Math.min(quantity, liveProduct.stock) }];

      return {
        ...prev,
        [activeUserId]: updatedList,
      };
    });

    setIsCartOpen(true);
    return { success: true };
  };

  const removeFromCart = (productId: string) => {
    setUserCarts((prev) => ({
      ...prev,
      [activeUserId]: (prev[activeUserId] || []).filter((item) => item.product.id !== productId),
    }));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    const liveProduct = products.find((p) => p.id === productId);
    const maxStock = liveProduct ? liveProduct.stock : 1;

    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const safeQty = Math.min(quantity, maxStock);

    setUserCarts((prev) => ({
      ...prev,
      [activeUserId]: (prev[activeUserId] || []).map((item) =>
        item.product.id === productId
          ? { ...item, quantity: safeQty, product: liveProduct || item.product }
          : item
      ),
    }));
  };

  const clearCart = () => {
    setUserCarts((prev) => ({
      ...prev,
      [activeUserId]: [],
    }));
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);

  // Confirmar compra: guarda la orden + detalles en ms-ordenes (PostgreSQL) y descuenta stock
  const checkout = async (): Promise<{ success: boolean; message?: string }> => {
    if (!currentUser) {
      return {
        success: false,
        message: 'Debes iniciar sesión con una cuenta para procesar tu compra.',
      };
    }

    const currentCart = userCarts[activeUserId] || [];
    if (currentCart.length === 0) {
      return { success: false, message: 'Tu carrito está vacío.' };
    }

    for (const item of currentCart) {
      const live = products.find((p) => p.id === item.product.id);
      if (!live || live.stock < item.quantity) {
        return {
          success: false,
          message: `No hay suficiente stock para "${item.product.name}" (Stock actual: ${
            live ? live.stock : 0
          }). Por favor ajusta la cantidad.`,
        };
      }
    }

    const ordenPayload = {
      usuarioId: /^\d+$/.test(currentUser.id) ? Number(currentUser.id) : null,
      cliente: currentUser.name,
      rut: currentUser.rut || '11111111-1',
      total: cartTotal,
      estado: 'Completada',
      detalles: currentCart.map((ci) => ({
        productoId: /^\d+$/.test(ci.product.id) ? Number(ci.product.id) : null,
        codigoProducto: ci.product.code,
        nombreProducto: ci.product.name,
        cantidad: ci.quantity,
        precioUnitario: ci.product.price,
      })),
    };

    try {
      // 1. Descontar stock real en PostgreSQL (ms-productos) para cada producto del carrito
      for (const ci of currentCart) {
        const descRes = await fetch(
          `${API_PRODUCTOS}/${ci.product.id}/descontar?cantidad=${ci.quantity}`,
          { method: 'POST' }
        );

        if (!descRes.ok) {
          const msg = await leerErrorBackend(
            descRes,
            `No hay stock suficiente para "${ci.product.name}".`
          );
          await refreshProducts();
          return { success: false, message: msg };
        }
      }

      // 2. Registrar la orden y su detalle en PostgreSQL (ms-ordenes)
      const response = await fetch(API_ORDENES, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ordenPayload),
      });

      if (!response.ok) {
        const msg = await leerErrorBackend(response, 'No se pudo registrar la orden en el servidor.');
        return { success: false, message: msg };
      }

      const createdOrder = await response.json();
      setOrders((prev) => [mapearOrdenBackend(createdOrder), ...prev]);

      // 3. Refrescar catálogo desde PostgreSQL para reflejar el stock actualizado (incluyendo 0 / Agotado)
      await refreshProducts();
      clearCart();

      return {
        success: true,
        message: `¡Compra realizada con éxito! Orden ${createdOrder.numeroOrden} registrada en la base de datos.`,
      };
    } catch (err) {
      console.error('Error al procesar orden en ms-ordenes:', err);
      return {
        success: false,
        message: 'No se pudo conectar con ms-ordenes (puerto 8082). Verifica que el contenedor esté corriendo.',
      };
    }
  };

  return (
    <AppContext.Provider
      value={{
        users,
        currentUser,
        login,
        logout,
        registerUser,
        updateUser,
        deleteUser,
        refreshUsers,
        products,
        getProductById,
        createProduct,
        updateProduct,
        deleteProduct,
        refreshProducts,
        orders,
        refreshOrders,
        updateOrderStatus,
        cart,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        checkout,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp debe ser utilizado dentro de un AppProvider');
  }
  return context;
};
