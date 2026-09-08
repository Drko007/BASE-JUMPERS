import { useState } from 'react';
import { Link } from 'react-router';
import {
  AlertTriangle,
  Ban,
  CheckCircle,
  Flag,
  RotateCcw,
  Shield,
  Star,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import EmptyState from '../components/EmptyState';
import PageLoader from '../components/layout/PageLoader';
import {
  useAdminStats,
  useProfessionals,
  useReports,
  useResolveReport,
  useSetProfessionalStatus,
} from '../hooks/queries';
import type { Professional, ProfessionalStatus } from '../data/types';
import { formatDateTime } from '@/lib/format';
import { formatKenyanPhone } from '@/lib/phone';

type Tab = 'overview' | 'professionals' | 'reports';

const STATUS_STYLE: Record<ProfessionalStatus, string> = {
  verified: 'bg-green-100 text-green-700',
  pending: 'bg-yellow-100 text-yellow-700',
  rejected: 'bg-gray-100 text-gray-600',
  suspended: 'bg-red-100 text-red-700',
};

export default function AdminDashboard() {
  const [tab, setTab] = useState<Tab>('overview');
  const [filter, setFilter] = useState<ProfessionalStatus | 'all'>('all');
  const { data: stats, isLoading } = useAdminStats();
  const { data: pros = [] } = useProfessionals({ includeUnverified: true, sortBy: 'rating' });
  const { data: reports = [] } = useReports();
  const setProStatus = useSetProfessionalStatus();
  const resolveReport = useResolveReport();

  if (isLoading || !stats) return <PageLoader />;

  const changeStatus = (pro: Professional, status: ProfessionalStatus) => {
    if (
      status === 'suspended' &&
      !window.confirm(`Suspend ${pro.name}? They will disappear from search.`)
    )
      return;
    setProStatus.mutate(
      { id: pro.id, status },
      {
        onSuccess: () => toast.success(`${pro.name} is now ${status}`),
        onError: () => toast.error('Update failed'),
      }
    );
  };

  const visiblePros = filter === 'all' ? pros : pros.filter((p) => p.status === filter);
  const openReports = reports.filter((r) => r.status === 'open');
  const proById = new Map(pros.map((p) => [p.id, p]));

  const statCards = [
    {
      icon: <Users className="h-6 w-6 text-blue-600" />,
      bg: 'bg-blue-100',
      label: 'Professionals',
      value: stats.totalProfessionals,
    },
    {
      icon: <AlertTriangle className="h-6 w-6 text-yellow-600" />,
      bg: 'bg-yellow-100',
      label: 'Pending verification',
      value: stats.pendingVerifications,
    },
    {
      icon: <CheckCircle className="h-6 w-6 text-green-600" />,
      bg: 'bg-green-100',
      label: 'Completed jobs',
      value: `${stats.completedBookings} / ${stats.totalBookings}`,
    },
    {
      icon: <Flag className="h-6 w-6 text-red-600" />,
      bg: 'bg-red-100',
      label: 'Open reports',
      value: stats.openReports,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6 flex items-center gap-2">
        <Shield className="h-6 w-6 text-gray-900" />
        <h1 className="text-2xl font-bold text-gray-900">Admin dashboard</h1>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {statCards.map((s) => (
          <div key={s.label} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <div className={`${s.bg} rounded-lg p-3`}>{s.icon}</div>
              <span className="text-2xl font-bold text-gray-900">{s.value}</span>
            </div>
            <p className="text-sm text-gray-600">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto" role="tablist">
        {(
          [
            ['overview', 'Overview'],
            ['professionals', `Professionals (${stats.pendingVerifications} pending)`],
            ['reports', `Reports (${openReports.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`whitespace-nowrap rounded-lg px-6 py-3 font-medium transition-colors ${
              tab === key
                ? 'bg-gray-900 text-white'
                : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-gray-900">Needs attention</h2>
            <ul className="space-y-3">
              {pros
                .filter((p) => p.status === 'pending')
                .map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img src={p.avatar} alt="" className="h-10 w-10 rounded-lg object-cover" />
                      <div>
                        <p className="font-medium text-gray-900">{p.name}</p>
                        <p className="text-xs text-gray-500">
                          {p.skill} · joined {formatDateTime(p.createdAt)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setTab('professionals');
                        setFilter('pending');
                      }}
                      className="text-sm text-primary hover:underline"
                    >
                      Review
                    </button>
                  </li>
                ))}
              {openReports.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-red-100 p-2">
                      <Flag className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{r.reason}</p>
                      <p className="text-xs text-gray-500">
                        {r.reporterName} · {formatDateTime(r.createdAt)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setTab('reports')}
                    className="text-sm text-primary hover:underline"
                  >
                    Open
                  </button>
                </li>
              ))}
              {stats.pendingVerifications === 0 && openReports.length === 0 && (
                <li className="text-sm text-gray-500">All clear.</li>
              )}
            </ul>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-gray-900">Platform statistics</h2>
            <dl className="grid grid-cols-2 gap-6">
              <div>
                <dt className="mb-1 text-sm text-gray-600">Average rating</dt>
                <dd className="flex items-center gap-2">
                  <Star className="h-6 w-6 fill-amber-400 text-amber-400" />
                  <span className="text-2xl font-bold text-gray-900">{stats.averageRating}</span>
                </dd>
              </div>
              <div>
                <dt className="mb-1 text-sm text-gray-600">Completion rate</dt>
                <dd className="flex items-center gap-2">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                  <span className="text-2xl font-bold text-gray-900">
                    {stats.totalBookings
                      ? Math.round((stats.completedBookings / stats.totalBookings) * 100)
                      : 0}
                    %
                  </span>
                </dd>
              </div>
            </dl>
          </section>
        </div>
      )}

      {tab === 'professionals' && (
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900">Manage professionals</h2>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as typeof filter)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
              aria-label="Filter by status"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
          {visiblePros.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={<Users className="h-16 w-16" />} title="No professionals match" />
            </div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {visiblePros.map((p) => (
                <li key={p.id} className="p-6 transition-colors hover:bg-gray-50">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <img src={p.avatar} alt="" className="h-16 w-16 rounded-xl object-cover" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900">{p.name}</h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[p.status]}`}
                        >
                          {p.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">
                        {p.skill} · {p.location} · {formatKenyanPhone(p.phone)}
                      </p>
                      <div className="mt-2 flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                          {p.rating} ({p.reviewCount})
                        </span>
                        <span>{p.completedJobs} jobs</span>
                        <span>{p.yearsOfExperience} yrs</span>
                      </div>
                      {p.bio && <p className="mt-2 text-sm text-gray-700">{p.bio}</p>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {p.status === 'pending' && (
                        <>
                          <ActionButton
                            onClick={() => changeStatus(p, 'verified')}
                            tone="green"
                            icon={<CheckCircle className="h-4 w-4" />}
                          >
                            Verify
                          </ActionButton>
                          <ActionButton
                            onClick={() => changeStatus(p, 'rejected')}
                            tone="gray"
                            icon={<XCircle className="h-4 w-4" />}
                          >
                            Reject
                          </ActionButton>
                        </>
                      )}
                      {p.status === 'verified' && (
                        <ActionButton
                          onClick={() => changeStatus(p, 'suspended')}
                          tone="red"
                          icon={<Ban className="h-4 w-4" />}
                        >
                          Suspend
                        </ActionButton>
                      )}
                      {(p.status === 'suspended' || p.status === 'rejected') && (
                        <ActionButton
                          onClick={() => changeStatus(p, 'verified')}
                          tone="green"
                          icon={<RotateCcw className="h-4 w-4" />}
                        >
                          Reinstate
                        </ActionButton>
                      )}
                      <Link
                        to={`/professional/${p.id}`}
                        className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === 'reports' && (
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 p-6">
            <h2 className="text-xl font-bold text-gray-900">Reports</h2>
          </div>
          {reports.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<AlertTriangle className="h-16 w-16" />}
                title="No reports"
                description="Customer reports will appear here"
              />
            </div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {reports.map((r) => {
                const pro = r.professionalId ? proById.get(r.professionalId) : undefined;
                return (
                  <li key={r.id} className="flex flex-col gap-3 p-6 sm:flex-row sm:items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900">{r.reason}</h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            r.status === 'open'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {r.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">
                        By {r.reporterName}
                        {pro && (
                          <>
                            {' '}
                            about{' '}
                            <Link
                              to={`/professional/${pro.id}`}
                              className="text-primary hover:underline"
                            >
                              {pro.name}
                            </Link>
                          </>
                        )}{' '}
                        · {formatDateTime(r.createdAt)}
                      </p>
                      <p className="mt-2 text-sm text-gray-700">{r.details}</p>
                    </div>
                    <div className="flex gap-2">
                      {pro && pro.status === 'verified' && (
                        <ActionButton
                          onClick={() => changeStatus(pro, 'suspended')}
                          tone="red"
                          icon={<Ban className="h-4 w-4" />}
                        >
                          Suspend
                        </ActionButton>
                      )}
                      {r.status === 'open' && (
                        <ActionButton
                          onClick={() =>
                            resolveReport.mutate(r.id, {
                              onSuccess: () => toast.success('Report resolved'),
                            })
                          }
                          tone="green"
                          icon={<CheckCircle className="h-4 w-4" />}
                        >
                          Resolve
                        </ActionButton>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function ActionButton({
  onClick,
  tone,
  icon,
  children,
}: {
  onClick: () => void;
  tone: 'green' | 'gray' | 'red';
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  const styles = {
    green: 'bg-green-600 text-white hover:bg-green-700',
    gray: 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50',
    red: 'border border-red-300 bg-white text-red-600 hover:bg-red-50',
  }[tone];
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${styles}`}
    >
      {icon}
      {children}
    </button>
  );
}
