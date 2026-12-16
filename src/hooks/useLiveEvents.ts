import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { SOCKET_URL } from '../api/client'
import { addAlert, type AlertEvent, type OccupancyEvent } from '../lib/live'

export type ZoneOccupancy = { zoneOccupancy: number; ts: number }

export function useLiveEvents(token: string | null, siteId: string | null) {
  const [connected, setConnected] = useState(false)
  const [alerts, setAlerts] = useState<AlertEvent[]>([])
  const [siteOccupancy, setSiteOccupancy] = useState<number | null>(null)
  const [zones, setZones] = useState<Record<string, ZoneOccupancy>>({})

  // the connection survives a site switch, so handlers read the site from a ref
  const siteRef = useRef<string | null>(siteId)

  useEffect(() => {
    siteRef.current = siteId
  }, [siteId])

  useEffect(() => {
    if (!token) return

    const socket = io(SOCKET_URL, { auth: { token }, transports: ['websocket', 'polling'] })

    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))

    socket.on('alert', (event: AlertEvent) => {
      if (!siteRef.current) return
      setAlerts((current) => addAlert(current, event, siteRef.current as string))
    })

    socket.on('live_occupancy', (event: OccupancyEvent) => {
      if (event.siteId !== siteRef.current) return
      setSiteOccupancy(event.siteOccupancy)
      setZones((current) => ({
        ...current,
        [event.zoneId]: { zoneOccupancy: event.zoneOccupancy, ts: event.ts },
      }))
    })

    return () => {
      socket.close()
    }
  }, [token])

  // a different site starts with a clean feed
  useEffect(() => {
    setAlerts([])
    setSiteOccupancy(null)
    setZones({})
  }, [siteId])

  return { connected, alerts, siteOccupancy, zones }
}
