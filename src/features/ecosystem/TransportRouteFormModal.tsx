import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { createTransportRoute, updateTransportRoute } from '@/lib/api/listings'
import {
  TRANSPORT_TYPE_LABELS,
  type TransportRoute,
  type TransportStop,
} from '@/types/listing'
import { RoutePolylineEditorMap } from '@/components/map/RoutePolylineEditorMap'
import { Button, Input, Modal, useToast } from '@/components/ui'

interface TransportRouteFormModalProps {
  isOpen: boolean
  initialRoute: TransportRoute | null
  onClose: () => void
}

const routeSchema = z.object({
  route_name: z.string().trim().min(2, 'Nama jalur minimal 2 karakter.'),
  transport_type: z.enum(['bus', 'angkot', 'train', 'ferry', 'other']),
  city: z.string().trim().min(2, 'Kota minimal 2 karakter.'),
  fare_from: z.number().int().min(0, 'Tarif tidak boleh negatif.').nullable(),
  fare_to: z.number().int().min(0, 'Tarif tidak boleh negatif.').nullable(),
  frequency_minutes: z.number().int().positive('Interval kedatangan harus > 0 menit.').nullable(),
})

export function TransportRouteFormModal({
  isOpen,
  initialRoute,
  onClose,
}: TransportRouteFormModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialRoute ? 'Ubah Rute Transportasi Resmi' : 'Tambah Rute Transportasi Resmi'}
      description="Klik peta untuk menempatkan halte berurutan dan membentuk garis rute di KotaU."
      maxWidthClass="max-w-3xl"
    >
      <TransportRouteFormInner
        key={initialRoute?.id ?? 'new'}
        initialRoute={initialRoute}
        onClose={onClose}
      />
    </Modal>
  )
}

function TransportRouteFormInner({
  initialRoute,
  onClose,
}: {
  initialRoute: TransportRoute | null
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const [routeName, setRouteName] = useState(initialRoute?.route_name ?? '')
  const [transportType, setTransportType] = useState<TransportRoute['transport_type']>(
    initialRoute?.transport_type ?? 'bus'
  )
  const [city, setCity] = useState(initialRoute?.city ?? 'Yogyakarta')
  const [description, setDescription] = useState(initialRoute?.description ?? '')
  const [fareFrom, setFareFrom] = useState(
    initialRoute?.fare_from !== null && initialRoute?.fare_from !== undefined
      ? String(initialRoute.fare_from)
      : ''
  )
  const [fareTo, setFareTo] = useState(
    initialRoute?.fare_to !== null && initialRoute?.fare_to !== undefined
      ? String(initialRoute.fare_to)
      : ''
  )
  const [frequencyMinutes, setFrequencyMinutes] = useState(
    initialRoute?.frequency_minutes !== null && initialRoute?.frequency_minutes !== undefined
      ? String(initialRoute.frequency_minutes)
      : '15'
  )
  const [stops, setStops] = useState<TransportStop[]>(initialRoute?.stops ?? [])
  const [fieldError, setFieldError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: async () => {
      setFieldError(null)
      const parsedFareFrom = fareFrom.trim() ? Number(fareFrom.trim()) : null
      const parsedFareTo = fareTo.trim() ? Number(fareTo.trim()) : parsedFareFrom
      const parsedFreq = frequencyMinutes.trim() ? Number(frequencyMinutes.trim()) : null

      const parsed = routeSchema.safeParse({
        route_name: routeName,
        transport_type: transportType,
        city,
        fare_from: parsedFareFrom,
        fare_to: parsedFareTo,
        frequency_minutes: parsedFreq,
      })

      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? 'Data rute tidak valid.')
      }

      const cleanStops = stops
        .map((s, idx) => ({
          ...s,
          name: s.name.trim(),
          sequence: idx + 1,
        }))
        .filter((s) => s.name.length > 0)

      if (cleanStops.length < 2) {
        throw new Error('Tambahkan minimal 2 halte dengan nama yang valid pada peta.')
      }

      if (initialRoute) {
        return updateTransportRoute(initialRoute.id, {
          route_name: parsed.data.route_name,
          transport_type: parsed.data.transport_type,
          city: parsed.data.city,
          description: description.trim() || null,
          stops: cleanStops,
          fare_from: parsed.data.fare_from,
          fare_to: parsed.data.fare_to,
          frequency_minutes: parsed.data.frequency_minutes,
          is_verified: true,
        })
      }

      return createTransportRoute({
        route_name: parsed.data.route_name,
        transport_type: parsed.data.transport_type,
        city: parsed.data.city,
        description: description.trim() || null,
        stops: cleanStops,
        fare_from: parsed.data.fare_from,
        fare_to: parsed.data.fare_to,
        frequency_minutes: parsed.data.frequency_minutes,
        is_active: true,
        is_verified: true,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lg-transport-routes'] })
      queryClient.invalidateQueries({ queryKey: ['transport-routes'] })
      toast.success(
        initialRoute
          ? 'Rute transportasi resmi diperbarui.'
          : 'Rute transportasi resmi berhasil ditambahkan.'
      )
      onClose()
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan rute transportasi.'
      setFieldError(msg)
      toast.error(msg)
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        mutation.mutate()
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="sm:col-span-2">
          <Input
            id="route-name"
            label="Nama jalur / koridor"
            required
            value={routeName}
            onChange={(e) => setRouteName(e.target.value)}
            placeholder="cth: Trans Jogja Jalur 1A"
          />
        </div>
        <div>
          <label
            htmlFor="route-type"
            className="text-xs font-medium text-stone-700 mb-1.5 block"
          >
            Moda transportasi
          </label>
          <select
            id="route-type"
            value={transportType}
            onChange={(e) =>
              setTransportType(e.target.value as TransportRoute['transport_type'])
            }
            className="w-full h-10 rounded-xl bg-white border border-stone-300 px-3.5 text-sm text-stone-900 focus:outline-none focus:border-primary-600 cursor-pointer"
          >
            {Object.entries(TRANSPORT_TYPE_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
        <Input
          id="route-city"
          label="Kota"
          required
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="cth: Yogyakarta"
        />
        <Input
          id="route-fare-from"
          label="Tarif minimum (Rp)"
          type="number"
          min={0}
          value={fareFrom}
          onChange={(e) => setFareFrom(e.target.value)}
          placeholder="cth: 3600"
        />
        <Input
          id="route-fare-to"
          label="Tarif maksimum (Rp)"
          type="number"
          min={0}
          value={fareTo}
          onChange={(e) => setFareTo(e.target.value)}
          placeholder="cth: 3600"
        />
        <Input
          id="route-frequency"
          label="Interval (menit)"
          type="number"
          min={1}
          value={frequencyMinutes}
          onChange={(e) => setFrequencyMinutes(e.target.value)}
          placeholder="15"
        />
      </div>

      <div>
        <label
          htmlFor="route-desc"
          className="text-xs font-medium text-stone-700 mb-1.5 block"
        >
          Keterangan rute (opsional)
        </label>
        <textarea
          id="route-desc"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Koridor utama, jam layanan, atau catatan integrasi stasiun..."
          className="w-full rounded-xl bg-white border border-stone-300 px-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-primary-600 resize-none"
        />
      </div>

      <RoutePolylineEditorMap stops={stops} onChange={setStops} />

      {fieldError && <p className="text-xs text-error font-medium">{fieldError}</p>}

      <div className="flex gap-2.5 pt-3 border-t border-stone-200">
        <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
          Batal
        </Button>
        <Button
          type="submit"
          variant="primary"
          className="flex-1"
          isLoading={mutation.isPending}
        >
          {initialRoute ? 'Simpan Perubahan Rute' : 'Simpan Rute Resmi'}
        </Button>
      </div>
    </form>
  )
}
