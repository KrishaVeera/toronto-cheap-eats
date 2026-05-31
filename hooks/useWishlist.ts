'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'

export function useWishlist() {
  const [wishlist, setWishlist] = useState<string[]>([])

  useEffect(() => {
    supabase
      .from('wishlist')
      .select('place_id')
      .then(({ data }) => {
        if (data) setWishlist(data.map((r: { place_id: string }) => r.place_id))
      })
  }, [])

  const toggleWishlist = useCallback(async (placeId: string) => {
    if (wishlist.includes(placeId)) {
      await supabase.from('wishlist').delete().eq('place_id', placeId)
      setWishlist(prev => prev.filter(id => id !== placeId))
    } else {
      await supabase.from('wishlist').insert({ place_id: placeId })
      setWishlist(prev => [...prev, placeId])
    }
  }, [wishlist])

  return { wishlist, toggleWishlist }
}
