import api from '@/components/reusables/axios'
import { useQuery } from '@tanstack/react-query'

export interface PsgcOption {
  code: string
  name: string
}

const useQueryLocations = () => {
  const apiVersion = process.env?.NEXT_PUBLIC_API_VERSION

  const getProvinces = () => {
    return useQuery({
      queryKey: ['provinces'],
      queryFn: async () => {
        const res = await api({
          method: 'GET',
          url: `/api/${apiVersion}/locations/provinces`,
        })
        return (res.data?.provinces ?? []) as PsgcOption[]
      },
      staleTime: Infinity,
    })
  }

  const getCities = (provinceCode: string) => {
    return useQuery({
      queryKey: ['cities', provinceCode],
      queryFn: async () => {
        const res = await api({
          method: 'GET',
          url: `/api/${apiVersion}/locations/cities`,
          params: { province_code: provinceCode },
        })
        return (res.data?.cities ?? []) as PsgcOption[]
      },
      enabled: !!provinceCode,
      staleTime: Infinity,
    })
  }

  const getBarangays = (cityCode: string) => {
    return useQuery({
      queryKey: ['barangays', cityCode],
      queryFn: async () => {
        const res = await api({
          method: 'GET',
          url: `/api/${apiVersion}/locations/barangays`,
          params: { city_code: cityCode },
        })
        return (res.data?.barangays ?? []) as PsgcOption[]
      },
      enabled: !!cityCode,
      staleTime: Infinity,
    })
  }

  return {
    getProvinces,
    getCities,
    getBarangays,
  }
}

export default useQueryLocations
