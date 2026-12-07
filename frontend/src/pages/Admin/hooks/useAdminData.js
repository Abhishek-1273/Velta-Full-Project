import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import api from '../../../api/api.js'
import { useDebouncedValue } from '../../../hooks/useDebouncedValue.js'

/** Dashboard data, list filters, loaders and derived lists for the admin console. */
export function useAdminData(isAdmin) {
  const [overview, setOverview] = useState(null)
  const [departmentsCatalog, setDepartmentsCatalog] = useState([])
  const [jobs, setJobs] = useState([])
  const [jobsLoading, setJobsLoading] = useState(false)
  const [applications, setApplications] = useState([])
  const [appCounts, setAppCounts] = useState({ all: 0, new: 0, shortlisted: 0, interview: 0, rejected: 0 })
  const [appsLoading, setAppsLoading] = useState(false)
  const [contacts, setContacts] = useState([])
  const [contactCounts, setContactCounts] = useState({ all: 0, new: 0, contacted: 0, qualified: 0, archived: 0 })
  const [contactsLoading, setContactsLoading] = useState(false)

  // Filters
  const [jobSearch, setJobSearch] = useState('')
  const [jobDeptFilter, setJobDeptFilter] = useState('all')
  const [jobStatusFilter, setJobStatusFilter] = useState('all')

  const [appSearch, setAppSearch] = useState('')
  const debouncedAppSearch = useDebouncedValue(appSearch.trim(), 300)
  const [appStatusFilter, setAppStatusFilter] = useState('all')
  const [appDeptFilter, setAppDeptFilter] = useState('all')
  const [appExpFilter, setAppExpFilter] = useState('all')

  const [contactSearch, setContactSearch] = useState('')
  const debouncedContactSearch = useDebouncedValue(contactSearch.trim(), 300)
  const [contactStatusFilter, setContactStatusFilter] = useState('all')
  const [contactTypeFilter, setContactTypeFilter] = useState('all')

  const loadOverview = useCallback(async () => {
    if (!isAdmin) return
    try {
      const { data } = await api.get('/admin/overview')
      if (data?.success) {
        setOverview(data)
        if (Array.isArray(data.departmentsCatalog)) {
          setDepartmentsCatalog(data.departmentsCatalog)
        }
      }
    } catch (err) {
      toast.error(err.userMessage || 'Unable to load dashboard stats')
    }
  }, [isAdmin])

  const loadJobs = useCallback(async () => {
    if (!isAdmin) return
    setJobsLoading(true)
    try {
      const { data } = await api.get('/admin/jobs')
      if (data?.success) {
        setJobs(data.jobs || [])
        if (Array.isArray(data.departmentsCatalog)) {
          setDepartmentsCatalog(data.departmentsCatalog)
        }
      }
    } catch (err) {
      toast.error(err.userMessage || 'Unable to load jobs')
    } finally {
      setJobsLoading(false)
    }
  }, [isAdmin])

  const loadApplications = useCallback(async () => {
    if (!isAdmin) return
    setAppsLoading(true)
    try {
      const params = { limit: 100 }
      if (appStatusFilter !== 'all') params.status = appStatusFilter
      if (appDeptFilter !== 'all') params.category = appDeptFilter
      if (appExpFilter !== 'all') params.experienceLevel = appExpFilter
      if (debouncedAppSearch) params.q = debouncedAppSearch

      const { data } = await api.get('/admin/applications', { params })
      if (data?.success) {
        setApplications(data.applications || [])
        if (data.counts) setAppCounts(data.counts)
      }
    } catch (err) {
      toast.error(err.userMessage || 'Unable to load applications')
    } finally {
      setAppsLoading(false)
    }
  }, [isAdmin, appStatusFilter, appDeptFilter, appExpFilter, debouncedAppSearch])

  const loadContacts = useCallback(async () => {
    if (!isAdmin) return
    setContactsLoading(true)
    try {
      const params = { limit: 100 }
      if (contactStatusFilter !== 'all') params.status = contactStatusFilter
      if (contactTypeFilter !== 'all') params.projectType = contactTypeFilter
      if (debouncedContactSearch) params.q = debouncedContactSearch

      const { data } = await api.get('/admin/contacts', { params })
      if (data?.success) {
        setContacts(data.contacts || [])
        if (data.counts) setContactCounts(data.counts)
      }
    } catch (err) {
      toast.error(err.userMessage || 'Unable to load contact leads')
    } finally {
      setContactsLoading(false)
    }
  }, [isAdmin, contactStatusFilter, contactTypeFilter, debouncedContactSearch])

  // Initial hydrate once authenticated as admin
  useEffect(() => {
    if (!isAdmin) return
    loadOverview()
    loadJobs()
  }, [isAdmin, loadOverview, loadJobs])

  useEffect(() => {
    if (!isAdmin) return
    loadApplications()
  }, [isAdmin, loadApplications])

  useEffect(() => {
    if (!isAdmin) return
    loadContacts()
  }, [isAdmin, loadContacts])

  const allDepartmentNames = useMemo(() => {
    const names = new Set(departmentsCatalog.map((d) => d.category))
    jobs.forEach((j) => {
      if (j.category) names.add(j.category)
    })
    return Array.from(names)
  }, [departmentsCatalog, jobs])

  const filteredJobs = useMemo(() => {
    const needle = jobSearch.trim().toLowerCase()
    return jobs.filter((job) => {
      if (jobDeptFilter !== 'all' && job.category !== jobDeptFilter) return false
      if (jobStatusFilter === 'active' && !job.isActive) return false
      if (jobStatusFilter === 'paused' && job.isActive) return false
      if (!needle) return true
      return (
        job.title?.toLowerCase().includes(needle) ||
        job.category?.toLowerCase().includes(needle) ||
        job.compensation?.toLowerCase().includes(needle) ||
        job.suggestedSkills?.some((s) => s.toLowerCase().includes(needle))
      )
    })
  }, [jobs, jobSearch, jobDeptFilter, jobStatusFilter])

  const deptImgMap = useMemo(() => {
    const map = new Map()
    departmentsCatalog.forEach((d) => {
      if (d.category && d.previewImg) map.set(d.category, d.previewImg)
    })
    return map
  }, [departmentsCatalog])

  const groupedJobs = useMemo(() => {
    const groups = new Map()
    filteredJobs.forEach((job) => {
      const key = job.category || 'Other'
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(job)
    })
    return Array.from(groups.entries()).map(([category, items]) => ({ category, items }))
  }, [filteredJobs])

  return {
    overview, departmentsCatalog, jobs, setJobs, jobsLoading,
    applications, setApplications, appCounts, appsLoading,
    contacts, setContacts, contactCounts, contactsLoading,
    jobSearch, setJobSearch, jobDeptFilter, setJobDeptFilter, jobStatusFilter, setJobStatusFilter,
    appSearch, setAppSearch, appStatusFilter, setAppStatusFilter, appDeptFilter, setAppDeptFilter, appExpFilter, setAppExpFilter,
    contactSearch, setContactSearch, contactStatusFilter, setContactStatusFilter, contactTypeFilter, setContactTypeFilter,
    loadOverview, loadJobs, loadApplications, loadContacts,
    allDepartmentNames, filteredJobs, deptImgMap, groupedJobs,
  }
}
