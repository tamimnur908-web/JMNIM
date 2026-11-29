import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Search, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  Phone, 
  Mail, 
  MapPin, 
  GraduationCap, 
  Clock, 
  X, 
  Loader2, 
  Check, 
  FileText, 
  ExternalLink,
  Building,
  AlertCircle
} from 'lucide-react';
import { TeacherApplication } from '../../types';
import { 
  getTeacherApplications, 
  reviewTeacherApplication 
} from '../../services/teacherApplicationService';
import { useAuth } from '../../context/AuthContext';

export const TeacherApplicationsSection: React.FC = () => {
  const { currentUser, userProfile } = useAuth();

  const [applications, setApplications] = useState<TeacherApplication[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');

  const [selectedApp, setSelectedApp] = useState<TeacherApplication | null>(null);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadApps = async () => {
    setLoading(true);
    try {
      const list = await getTeacherApplications();
      setApplications(list);
    } catch (err) {
      console.error("Error loading teacher applications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApps();
  }, []);

  const handleReview = async (applicationId: string, status: 'approved' | 'rejected') => {
    if (!currentUser) return;
    const actionText = status === 'approved' ? 'অনুমোদন' : 'প্রত্যাখ্যান';
    if (!window.confirm(`আপনি কি এই শিক্ষকের আবেদনটি ${actionText} করতে চান?`)) return;

    setActionLoading(true);
    setStatusMsg(null);
    try {
      await reviewTeacherApplication({
        applicationId,
        status,
        adminUid: currentUser.uid,
        adminName: userProfile?.displayName || 'অ্যাডমিন',
      });

      setStatusMsg({
        type: 'success',
        text: `আবেদনটি সফলভাবে ${actionText} করা হয়েছে।`,
      });
      await loadApps();
      if (selectedApp?.id === applicationId) setSelectedApp(null);
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err?.message || 'পদক্ষেপ গ্রহণে সমস্যা হয়েছে।' });
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = applications.filter((app) => {
    const matchesFilter = statusFilter === 'all' || app.status === statusFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = 
      !q ||
      app.fullName.toLowerCase().includes(q) ||
      app.phone.toLowerCase().includes(q) ||
      app.department.toLowerCase().includes(q) ||
      app.qualification.toLowerCase().includes(q);

    return matchesFilter && matchesSearch;
  });

  const pendingCount = applications.filter((a) => a.status === 'pending').length;

  return (
    <div className="space-y-6 font-bengali">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">
              নতুন শিক্ষক পদের চাকরির আবেদনসমূহ (Teacher Job Applications)
            </h2>
            {pendingCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                {pendingCount} টি অপেক্ষমাণ
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            পাবলিক ওয়েবসাইট থেকে জমা হওয়া নতুন শিক্ষক প্রার্থীদের যোগ্যতা যাচাই ও ইন্টারভিউ তালিকা তৈরি করুন
          </p>
        </div>

        <button
          onClick={loadApps}
          className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold transition"
        >
          রিফ্রেশ
        </button>
      </div>

      {statusMsg && (
        <div className={`p-3.5 rounded-2xl text-xs flex items-center justify-between ${
          statusMsg.type === 'success'
            ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
            : 'bg-rose-50 border border-rose-200 text-rose-900'
        }`}>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{statusMsg.text}</span>
          </div>
          <button onClick={() => setStatusMsg(null)} className="text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold w-full sm:w-auto">
          <button
            onClick={() => setStatusFilter('pending')}
            className={`px-3 py-1.5 rounded-lg transition ${
              statusFilter === 'pending' ? 'bg-white text-amber-800 shadow-xs' : 'text-slate-600'
            }`}
          >
            অপেক্ষমাণ ({applications.filter((a) => a.status === 'pending').length})
          </button>
          <button
            onClick={() => setStatusFilter('approved')}
            className={`px-3 py-1.5 rounded-lg transition ${
              statusFilter === 'approved' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600'
            }`}
          >
            মনোনীত ({applications.filter((a) => a.status === 'approved').length})
          </button>
          <button
            onClick={() => setStatusFilter('rejected')}
            className={`px-3 py-1.5 rounded-lg transition ${
              statusFilter === 'rejected' ? 'bg-white text-rose-800 shadow-xs' : 'text-slate-600'
            }`}
          >
            প্রত্যাখ্যাত ({applications.filter((a) => a.status === 'rejected').length})
          </button>
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg transition ${
              statusFilter === 'all' ? 'bg-white text-blue-800 shadow-xs' : 'text-slate-600'
            }`}
          >
            সকল ({applications.length})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="প্রার্থীর নাম বা বিভাগ..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
          />
        </div>
      </div>

      {/* Applications Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-700 mx-auto" />
            <p className="text-xs text-slate-500 font-bold">আবেদন লোড হচ্ছে...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Briefcase className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-bold text-slate-700">কোনো চাকরির আবেদন পাওয়া যায়নি</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-700 uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">প্রার্থীর নাম ও যোগাযোগ</th>
                  <th className="py-3 px-4">শিক্ষাগত যোগ্যতা</th>
                  <th className="py-3 px-4">বিভাগ ও অভিজ্ঞতা</th>
                  <th className="py-3 px-4">আবেদনের তারিখ</th>
                  <th className="py-3 px-4 text-center">স্ট্যাটাস</th>
                  <th className="py-3 px-4 text-right">পদক্ষেপ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{app.fullName}</p>
                      <p className="text-slate-500 font-sans flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{app.phone}</span>
                      </p>
                      {app.email && <p className="text-[11px] text-slate-400 font-sans">{app.email}</p>}
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-800">{app.qualification}</p>
                      <p className="text-[11px] text-slate-500 truncate max-w-xs">{app.presentAddress}</p>
                    </td>

                    <td className="py-3 px-4">
                      <span className="bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded">
                        {app.department}
                      </span>
                      <p className="text-[11px] text-slate-500 mt-1">অভিজ্ঞতা: {app.experienceYears}</p>
                    </td>

                    <td className="py-3 px-4 text-slate-500 font-sans">
                      {app.submittedAt ? app.submittedAt.substring(0, 10) : '—'}
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                        app.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : app.status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}>
                        {app.status === 'approved' ? 'মনোনীত' : app.status === 'pending' ? 'অপেক্ষমাণ' : 'প্রত্যাখ্যাত'}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedApp(app)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="সিভি ও বিস্তারিত দেখুন"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {app.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleReview(app.id, 'approved')}
                              disabled={actionLoading}
                              className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold text-[11px] transition"
                            >
                              মনোনয়ন
                            </button>
                            <button
                              onClick={() => handleReview(app.id, 'rejected')}
                              disabled={actionLoading}
                              className="px-2 py-1 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-lg font-bold text-[11px] transition"
                            >
                              বাতিল
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-emerald-700" />
                <span>শিক্ষক চাকরির আবেদন বিস্তারিত</span>
              </h3>
              <button
                onClick={() => setSelectedApp(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-slate-400">নাম:</span>
                    <p className="font-bold text-slate-900 text-sm">{selectedApp.fullName}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">মোবাইল:</span>
                    <p className="font-bold text-slate-900 font-sans">{selectedApp.phone}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">বিভাগ:</span>
                    <p className="font-bold text-emerald-800">{selectedApp.department}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">যোগ্যতা:</span>
                    <p className="font-bold text-slate-900">{selectedApp.qualification}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">অভিজ্ঞতা:</span>
                    <p className="font-bold text-slate-900">{selectedApp.experienceYears}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">পূর্বের প্রতিষ্ঠান:</span>
                    <p className="font-bold text-slate-900">{selectedApp.previousInstitution || 'উল্লেখ নেই'}</p>
                  </div>
                </div>
                <div>
                  <span className="text-slate-400">বর্তমান ঠিকানা:</span>
                  <p className="font-semibold text-slate-800 mt-0.5">{selectedApp.presentAddress}</p>
                </div>
              </div>

              {selectedApp.introduction && (
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">সংক্ষিপ্ত আত্মপরিচয়:</span>
                  <p className="text-slate-700 mt-1 leading-relaxed whitespace-pre-line">{selectedApp.introduction}</p>
                </div>
              )}

              {selectedApp.cvUrl && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between">
                  <span className="text-blue-900 font-bold">সিভি / রেজুমে ড্রাইভ লিংক:</span>
                  <a
                    href={selectedApp.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 bg-blue-700 text-white font-bold px-3 py-1 rounded-lg text-xs hover:bg-blue-800 transition"
                  >
                    <span>ফাইল দেখুন</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setSelectedApp(null)}
                className="flex-1 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 transition"
              >
                বন্ধ করুন
              </button>
              {selectedApp.status === 'pending' && (
                <>
                  <button
                    onClick={() => handleReview(selectedApp.id, 'rejected')}
                    className="px-4 py-2 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-xl font-bold text-xs transition"
                  >
                    প্রত্যাখ্যান
                  </button>
                  <button
                    onClick={() => handleReview(selectedApp.id, 'approved')}
                    className="flex-1 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs transition"
                  >
                    মনোনয়ন (Approve)
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
