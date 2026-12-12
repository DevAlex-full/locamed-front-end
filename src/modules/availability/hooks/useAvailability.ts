import { useQuery } from '@tanstack/react-query'
import { getAvailability } from '../api/availability'
import { type AvailabilityFilters } from '../types'

export const availabilityKeys = {
  all: ['availability'] as const,
  calendar: (filters: AvailabilityFilters) =>
    [...availabilityKeys.all, filters] as const,
}

export function useAvailability(filters: AvailabilityFilters) {
  return useQuery({
    queryKey: availabilityKeys.calendar(filters),
    queryFn: () => getAvailability(filters),
  })
}
