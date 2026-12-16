
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  Download,
  RefreshCw,
  LogOut,
  Eye,
  X,
  ShieldCheck,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700',
  confirmed: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-700',
}

function AdminDashboard() {
  const navigate = useNavigate()
  const token = sessionStorage.getItem('kina_admin_token')
  const username = sessionStorage.getItem('kina_admin_username') || 'Admin'

  const [registrations, setRegistrations] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState('')

  const logout = useCallback(() => {
    sessionStorage.removeItem('kina_admin_token')
    sessionStorage.removeItem('kina_admin_username')
    navigate('/admin', { replace: true })
  }, [navigate])

  const loadRegistrations = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/registrations`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const result = await response.json()

      if (response.status === 401 || response.status === 403) {
        logout()
        return
      }

      if (!response.ok) {
        throw new Error(result.message || 'Unable to load registrations.')
      }

      setRegistrations(result.registrations || [])
    } catch (err) {
      setError(err.message || 'Unable to connect to the backend.')
    } finally {
      setLoading(false)
    }
  }, [logout, token])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      loadRegistrations()
    }, 0)

    return () => window.clearTimeout(timeoutId)
  }, [loadRegistrations])

  const counts = useMemo(() => ({
    total: registrations.length,
    pending: registrations.filter(
      (item) => item.registrationStatus === 'pending',
    ).length,
    confirmed: registrations.filter(
      (item) => item.registrationStatus === 'confirmed',
    ).length,
    cancelled: registrations.filter(
      (item) => item.registrationStatus === 'cancelled',
    ).length,
  }), [registrations])

  const filteredRegistrations = useMemo(() => {
    const term = search.trim().toLowerCase()

    return registrations.filter((item) => {
      const matchesSearch =
        !term ||
        [
          item.fullName,
          item.whatsapp,
          item.church,
          item.occupation,
          item.departureLocation,
        ].some((value) => value?.toLowerCase().includes(term))

      const matchesStatus =
        statusFilter === 'all' ||
        item.registrationStatus === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [registrations, search, statusFilter])

  const updateStatus = async (id, status) => {
    setUpdatingId(id)
    setError('')

    try {
      const response = await fetch(
        `${API_URL}/registrations/${id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        },
      )

      const result = await response.json()

      if (response.status === 401 || response.status === 403) {
        logout()
        return
      }

      if (!response.ok) {
        throw new Error(result.message || 'Unable to update status.')
      }

      setRegistrations((previous) =>
        previous.map((item) =>
          item.id === id ? result.registration : item,
        ),
      )

      setSelected((previous) =>
        previous?.id === id ? result.registration : previous,
      )
    } catch (err) {
      setError(err.message || 'Unable to update registration.')
    } finally {
      setUpdatingId('')
    }
  }

  const exportCSV = () => {
    const columns = [
      ['Full Name', 'fullName'],
      ['Gender', 'gender'],
      ['WhatsApp', 'whatsapp'],
      ['Other Contact', 'otherContact'],
      ['Occupation', 'occupation'],
      ['Programme', 'programme'],
      ['Languages', 'languages'],
      ['Church', 'church'],
      ['Church Role', 'churchRole'],
      ['Previous Outreach', 'previousOutreach'],
      ['Last Participation', 'lastParticipation'],
      ['Expectations', 'expectations'],
      ['Holy Spirit Baptism', 'holySpirit'],
      ['Medical Condition', 'medicalCondition'],
      ['Medical Details', 'medicalDetails'],
      ['Food Allergy', 'foodAllergy'],
      ['Allergy Details', 'allergyDetails'],
      ['Emergency Contact Name', 'emergencyName'],
      ['Emergency Contact Number', 'emergencyContact'],
      ['Departure Location', 'departureLocation'],
      ['Registration Status', 'registrationStatus'],
      ['Submitted At', 'submittedAt'],
    ]

    const escapeCSV = (value) => {
      let text = String(value ?? '')

      // Prevent spreadsheet formula execution in exported cells.
      if (/^[\s]*[=+\-@]/.test(text)) {
        text = `'${text}`
      }

      return `"${text.replace(/"/g, '""')}"`
    }

    const rows = [
      columns.map(([label]) => escapeCSV(label)).join(','),
      ...filteredRegistrations.map((item) =>
        columns.map(([, key]) => escapeCSV(item[key])).join(','),
      ),
    ]

    const blob = new Blob(
      ['\uFEFF' + rows.join('\r\n')],
      { type: 'text/csv;charset=utf-8;' },
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'kina-outreach-registrations.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  const formatDate = (value) => {
    if (!value) return 'Not available'

    return new Date(value).toLocaleString()
  }

  const detailGroups = selected
    ? [
        {
          title: 'Personal Information',
          fields: [
            ['Full Name', 'fullName'],
            ['Gender', 'gender'],
            ['WhatsApp', 'whatsapp'],
            ['Other Contact', 'otherContact'],
            ['Occupation', 'occupation'],
            ['Programme of Study', 'programme'],
            ['Languages', 'languages'],
          ],
        },
        {
          title: 'Spiritual Background',
          fields: [
            ['Church', 'church'],
            ['Church Role', 'churchRole'],
            ['Previous Outreach', 'previousOutreach'],
            ['Last Participation', 'lastParticipation'],
            ['Expectations', 'expectations'],
            ['Holy Spirit Baptism', 'holySpirit'],
          ],
        },
        {
          title: 'Health & Emergency',
          fields: [
            ['Medical Condition', 'medicalCondition'],
            ['Medical Details', 'medicalDetails'],
            ['Food Allergy', 'foodAllergy'],
            ['Allergy Details', 'allergyDetails'],
            ['Emergency Contact Name', 'emergencyName'],
            ['Emergency Contact Number', 'emergencyContact'],
          ],
        },
        {
          title: 'Transportation',
          fields: [
            ['Departure Location', 'departureLocation'],
          ],
        },
      ]
    : []

  return (
    <div className="min-h-screen bg-[#F6F9F6]">
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-800 text-white">
              <ShieldCheck size={23} />
            </div>

            <div>
              <p className="font-bold text-green-950">KINA Outreach</p>
              <p className="text-xs text-gray-500">Administration Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-gray-600 sm:block">
              Welcome, {username}
            </span>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 md:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-green-700">
              OVERVIEW
            </p>

            <h1 className="mt-2 text-3xl font-bold text-green-950">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              View and manage KINA Outreach participants.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setLoading(true)
                setError('')
                loadRegistrations()
              }}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <button
              type="button"
              onClick={exportCSV}
              disabled={filteredRegistrations.length === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-green-800 px-4 py-3 text-sm font-semibold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download size={16} />
              Export CSV
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: 'Total Registrations',
              value: counts.total,
              icon: Users,
              color: 'text-blue-700',
              bg: 'bg-blue-50',
            },
            {
              label: 'Pending',
              value: counts.pending,
              icon: Clock,
              color: 'text-amber-700',
              bg: 'bg-amber-50',
            },
            {
              label: 'Confirmed',
              value: counts.confirmed,
              icon: CheckCircle2,
              color: 'text-green-700',
              bg: 'bg-green-50',
            },
            {
              label: 'Cancelled',
              value: counts.cancelled,
              icon: XCircle,
              color: 'text-red-700',
              bg: 'bg-red-50',
            },
          ].map((stat) => {
            const Icon = stat.icon

            return (
              <div
                key={stat.label}
                className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500">{stat.label}</p>

                  <div className={`rounded-lg p-2 ${stat.bg} ${stat.color}`}>
                    <Icon size={20} />
                  </div>
                </div>

                <p className="mt-4 text-3xl font-bold text-gray-900">
                  {stat.value}
                </p>
              </div>
            )
          })}
        </div>

        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-5 md:p-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h2 className="text-lg font-bold text-green-950">
                  Participant Registrations
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {filteredRegistrations.length} registration(s) found
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search participants..."
                    className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-green-700 sm:w-64"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-700"
                >
                  <option value="all">All statuses</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-gray-500">
              Loading registrations...
            </div>
          ) : filteredRegistrations.length === 0 ? (
            <div className="p-12 text-center">
              <Users size={36} className="mx-auto text-gray-300" />

              <p className="mt-4 font-semibold text-gray-700">
                No registrations found
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Try changing your search or filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Participant</th>
                    <th className="px-5 py-4">WhatsApp</th>
                    <th className="px-5 py-4">Departure</th>
                    <th className="px-5 py-4">Submitted</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Details</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredRegistrations.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {item.fullName}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {item.occupation}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {item.whatsapp}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {item.departureLocation}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {formatDate(item.submittedAt)}
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={item.registrationStatus}
                          disabled={updatingId === item.id}
                          onChange={(event) =>
                            updateStatus(item.id, event.target.value)
                          }
                          className={`rounded-full px-3 py-2 text-xs font-semibold outline-none disabled:opacity-50 ${
                            statusStyles[item.registrationStatus] ||
                            'bg-gray-100 text-gray-700'
                          }`}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => setSelected(item)}
                          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="participant-details-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white p-5">
              <div>
                <h2
                  id="participant-details-title"
                  className="text-lg font-bold text-green-950"
                >
                  Participant Details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Submitted {formatDate(selected.submittedAt)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close details"
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              {detailGroups.map((group) => (
                <section
                  key={group.title}
                  className="rounded-xl border border-gray-100 p-4"
                >
                  <h3 className="mb-4 font-bold text-green-900">
                    {group.title}
                  </h3>

                  <div className="space-y-3">
                    {group.fields.map(([label, field]) => (
                      <div
                        key={field}
                        className="flex flex-col justify-between gap-1 text-sm sm:flex-row"
                      >
                        <span className="text-gray-500">{label}</span>

                        <span className="whitespace-pre-wrap font-medium text-gray-900 sm:max-w-[60%] sm:text-right">
                          {selected[field] || 'Not provided'}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              ))}

              <div className="rounded-xl bg-green-50 p-4 text-sm">
                <p className="font-semibold text-green-900">
                  Registration status
                </p>

                <select
                  value={selected.registrationStatus}
                  disabled={updatingId === selected.id}
                  onChange={(event) =>
                    updateStatus(selected.id, event.target.value)
                  }
                  className="mt-3 w-full rounded-lg border border-green-200 bg-white px-3 py-2 outline-none"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <p className="text-xs leading-5 text-gray-500">
                This record contains confidential participant, health and
                emergency information. Share it only with authorized
                organizers.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
