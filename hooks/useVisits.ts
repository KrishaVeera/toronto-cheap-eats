'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Visit, NewVisit } from '@/lib/types'

export function useVisits() {
  const [visits, setVisits] = useState<Visit[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('visits')
      .select('*')
      .order('visited_date', { ascending: false })
      .then(({ data }) => {
        if (data) setVisits(data as Visit[])
        setLoading(false)
      })
  }, [])

  const addVisit = useCallback(async (visit: NewVisit): Promise<Visit> => {
    const { data, error } = await supabase
      .from('visits')
      .insert(visit)
      .select()
      .single()
    if (error) throw error
    setVisits(prev => [data as Visit, ...prev])
    return data as Visit
  }, [])

  const visitedIds = new Set(visits.map(v => v.place_id))

  return { visits, visitedIds, addVisit, loading }
}
