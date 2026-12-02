interface SupplierObj{
  tin: string
  email: string
  created_at?: Date
  id: number | null
  last_name: string
  trade_name: string
  first_name: string
  middle_name: string
  postal_code: string
  phone_number: string
  first_address: string
  second_address: string
  classification: string
  registered_name: string
  idempotency_key?: string
  is_active?: boolean
  substreet?: string
  street?: string
  barangay?: string
  barangay_code?: string
  city_municipality?: string
  city_municipality_code?: string
  province?: string
  province_code?: string
}

type SupplierErr = {
  tin: string
  email: string
  last_name: string
  trade_name: string
  first_name: string
  middle_name: string
  phone_number: string
  first_address: string
  second_address: string
  classification: string
  registered_name: string
  street?: string
  barangay?: string
  city_municipality?: string
  province?: string
};

interface Supplier{
    supplierObj: SupplierObj
    supplierArr: SupplierObj[]
    totalSuppliers: number
    supplierErr: Record<string, string | { value: string; }>
}

type SupplierRow = {
  id: number | null
  tin: string
  email: string
  trade_name: string
  created_at: string
  phone_number: string
  supplier_name: string
  first_address: string
  second_address: string
  classification: string
  registered_name: string
}

export type {
    Supplier,
    SupplierErr,
    SupplierObj,
    SupplierRow,
}