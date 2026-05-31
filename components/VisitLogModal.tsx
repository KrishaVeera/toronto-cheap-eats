'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { supabase } from '@/lib/supabase'
import type { GooglePlace, NewVisit } from '@/lib/types'

interface Props {
  place: GooglePlace | null
  onSave: (visit: NewVisit) => Promise<void>
  onClose: () => void
}

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

export default function VisitLogModal({ place, onSave, onClose }: Props) {
  const [note, setNote] = useState('')
  const [date, setDate] = useState(todayStr())
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  if (!place) return null

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const handleSave = async () => {
    setSaving(true)
    setError(null)

    try {
      let photoUrl: string | null = null

      if (file) {
        const ext = file.name.split('.').pop()
        const path = `${place.place_id}/${Date.now()}.${ext}`
        const { error: uploadError } = await supabase.storage
          .from('visit-photos')
          .upload(path, file, { upsert: true })

        if (uploadError) throw uploadError

        const { data: urlData } = supabase.storage
          .from('visit-photos')
          .getPublicUrl(path)
        photoUrl = urlData.publicUrl
      }

      await onSave({
        place_id: place.place_id,
        photo_url: photoUrl,
        note: note.trim() || null,
        visited_date: date,
      })

      onClose()
    } catch (err) {
      console.error(err)
      setError('Failed to save. Check your Supabase setup.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full sm:max-w-md bg-zinc-900 rounded-t-2xl sm:rounded-2xl border border-zinc-800 shadow-2xl">
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 bg-zinc-600 rounded-full" />
        </div>

        <div className="px-5 pt-4 pb-6 space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-base font-semibold">Log my visit</h3>
              <p className="text-sm text-zinc-400 mt-0.5">{place.name}</p>
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-zinc-400">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Photo upload */}
          <div>
            <p className="text-xs font-medium text-zinc-400 mb-2">Photo</p>
            {preview ? (
              <div className="relative w-full h-44 rounded-xl overflow-hidden bg-zinc-800">
                <Image src={preview} alt="Preview" fill className="object-cover" />
                <button
                  onClick={() => { setFile(null); setPreview(null) }}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-zinc-900/80 flex items-center justify-center text-white"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ) : (
              <button
                onClick={() => inputRef.current?.click()}
                className="w-full h-28 rounded-xl border-2 border-dashed border-zinc-700 hover:border-zinc-500 flex flex-col items-center justify-center gap-2 text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-sm">Add a photo</span>
              </button>
            )}
            <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
          </div>

          {/* Note */}
          <div>
            <label className="text-xs font-medium text-zinc-400">Note</label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value.slice(0, 200))}
              placeholder="What did you think?"
              rows={3}
              className="mt-1.5 w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500 resize-none"
            />
            <p className="text-xs text-zinc-600 text-right mt-1">{note.length}/200</p>
          </div>

          {/* Date */}
          <div>
            <label className="text-xs font-medium text-zinc-400">Date</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="mt-1.5 w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-zinc-500"
            />
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          {/* Save */}
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-white hover:bg-zinc-100 disabled:opacity-50 text-zinc-900 font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-zinc-400 border-t-zinc-900 animate-spin" />
                Saving…
              </>
            ) : (
              'Save visit'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
