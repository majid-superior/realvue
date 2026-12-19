export interface Feature {
  title: string;
  description: string;
}

export interface Step {
  number: string;
  title: string;
  description: string;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  businessName: string;
  email: string;
  password: string;
}

export interface PublicBusiness {
  id: number;
  businessName: string;
  address: string | null;
  phoneNumber: string | null;
  qr: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  businessId: number;
  business: PublicBusiness;
}

export interface UpdateBusinessPayload {
  businessName?: string;
  address?: string | null;
  phoneNumber?: string | null;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}
