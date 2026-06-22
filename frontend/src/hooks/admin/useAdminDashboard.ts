import { useState, useEffect, useCallback } from 'react'
import { adminApi } from '../../lib/adminApi'

export function useAdminDashboard() {
  const [registrations, setRegistrations] = useState<{ date: string; count: number }[]>([])
  const [regPeriod, setRegPeriod] = useState(30)
  const [regTotal, setRegTotal] = useState(0)
  const [activity, setActivity] = useState<any[]>([])
  const [regLoading, setRegLoading] = useState(true)
  const [activityLoading, setActivityLoading] = useState(true)

  const fetchRegistrations = useCallback(async (period: number) => {
    try {
      setRegLoading(true)
      const res = await adminApi.getRegistrationStats(period)
      if (res.success) {
        setRegistrations(res.data.chartData)
        setRegTotal(res.data.total)
        setRegPeriod(res.data.period)
      }
    } catch {
      setRegistrations([])
      setRegTotal(0)
    } finally {
      setRegLoading(false)
    }
  }, [])

  const fetchActivity = useCallback(async () => {
    try {
      setActivityLoading(true)
      const res = await adminApi.getRecentActivity(15)
      if (res.success) {
        setActivity(res.data.recentCalculations)
      }
    } catch {
      setActivity([])
    } finally {
      setActivityLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRegistrations(regPeriod)
  }, [regPeriod, fetchRegistrations])

  useEffect(() => {
    fetchActivity()
  }, [fetchActivity])

  return {
    registrations,
    regPeriod,
    regTotal,
    regLoading,
    activity,
    activityLoading,
    setRegPeriod,
    refetchActivity: fetchActivity
  }
}
