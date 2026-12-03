export interface ProductSpec {
  [key: string]: string;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  shortDesc: string;
  fullDesc: string;
  category: string;
  brand?: string;
  price: number;
  formattedPrice: string;
  stock: number;
  image: string;
  featured?: boolean;
  specs: ProductSpec;
}
