import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  AlertCircle, 
  Clock, 
  GraduationCap, 
  Phone, 
  Mail, 
  Calendar, 
  X,
  Loader2,
  Check,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { 
  GuardianRegistrationRequest, 
  Student 
} from '../../types';
import { 
  getGuardianRequests, 
  approveGuardianRequest, 
  rejectGuardianRequest 
} from '../../services/guardianService';
import { useAuth } from '../../context/AuthContext';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../config/firebase';

export const GuardianApprovalsSection: React.FC = () => {
  const { currentUser, userProfile } = useAuth();

  const [requests, setRequests] = useState<GuardianRegistrationRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');

  // Details Modal
  const [selectedReq, setSelectedReq] = useState<GuardianRegistrationRequest | null>(null);
  const [verifiedStudent, setVerifiedStudent] = useState<Student | null>(null);
  const [verifyingStudent, setVerifyingStudent] = useState<boolean>(false);

  // Reject Reason Modal
  const [rejectingReqId, setRejectingReqId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState<string>('');

  // Action status message
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Load requests
  const loadRequests = async () => {
    setLoading(true);
    try {
      const list = await getGuardianRequests();
      setRequests(list);
    } catch (err) {
      console.error("Error loading guardian requests:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  // When viewing details, verify student record in 'students'
  const handleViewDetails = async (req: GuardianRegistrationRequest) => {
    setSelectedReq(req);
    setVerifyingStudent(true);
    setVerifiedStudent(null);

    try {
      const sQuery = query(collection(db, 'students'), where('studentId', '==', req.studentId));
      const sSnap = await getDocs(sQuery);
      if (!sSnap.empty) {
        setVerifiedStudent({ id: sSnap.docs[0].id, ...sSnap.docs[0].data() } as Student);
      }
    } catch (err) {
      console.warn("Could not verify student record:", err);
    } finally {
      setVerifyingStudent(false);
    }
  };

  // Handle Approve
  const handleApprove = async (req: GuardianRegistrationRequest) => {
    if (!currentUser) return;
    if (!window.confirm(`আপনি কি নিশ্চিত যে আপনি ${req.guardianName}-কে শিক্ষার্থী ${req.studentName} (ID: ${req.studentId}) এর অভিভাবক হিসেবে অনুমোদন করতে চান?`)) {
      return;
    }

    setActionLoading(true);
    setStatusMsg(null);
    try {
      await approveGuardianRequest({
        requestId: req.id,
        adminUid: currentUser.uid,
        adminName: userProfile?.displayName || 'অ্যাডমিন',
        remarks: 'শিক্ষার্থীর তথ্য যাচাইপূর্বক অনুমোদিত',
      });

      setStatusMsg({ type: 'success', text: 'অভিভাবক লিঙ্ক আবেদন সফলভাবে অনুমোদিত হয়েছে।' });
      await loadRequests();
      if (selectedReq?.id === req.id) setSelectedReq(null);
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err?.message || 'অনুমোদনে সমস্যা হয়েছে।' });
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Reject Submit
  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !rejectingReqId) return;

    if (!rejectReason.trim()) {
      alert('অনুগ্রহ করে প্রত্যাখ্যানের কারণ উল্লেখ করুন।');
      return;
    }

    setActionLoading(true);
    setStatusMsg(null);
    try {
      await rejectGuardianRequest({
        requestId: rejectingReqId,
        adminUid: currentUser.uid,
        adminName: userProfile?.displayName || 'অ্যাডমিন',
        reason: rejectReason.trim(),
      });

      setStatusMsg({ type: 'success', text: 'আবেদনটি সফলভাবে প্রত্যাখ্যান করা হয়েছে।' });
      setRejectingReqId(null);
      setRejectReason('');
      await loadRequests();
      if (selectedReq?.id === rejectingReqId) setSelectedReq(null);
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err?.message || 'প্রত্যাখ্যানে সমস্যা হয়েছে।' });
    } finally {
      setActionLoading(false);
    }
  };

  // Filter requests
  const filtered = requests.filter((r) => {
    const matchesFilter = statusFilter === 'all' || r.status === statusFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = 
      !q || 
      r.guardianName.toLowerCase().includes(q) ||
      r.guardianPhone.toLowerCase().includes(q) ||
      r.studentName.toLowerCase().includes(q) ||
      r.studentId.toLowerCase().includes(q);

    return matchesFilter && matchesSearch;
  });

  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  return (
    <div className="space-y-6 font-bengali">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">
              অভিভাবক রেজিস্ট্রেশন ও শিক্ষার্থী লিঙ্ক অনুমোদন (Guardian Requests)
            </h2>
            {pendingCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                {pendingCount} টি অপেক্ষমাণ
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            নিবন্ধনকারী অভিভাবকদের তথ্য ও শিক্ষার্থীর সম্পর্ক যাচাই করে অনুমোদন বা প্রত্যাখ্যান করুন
          </p>
        </div>

        <button
          onClick={loadRequests}
          className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold transition flex items-center gap-1.5"
        >
          <span>রিফ্রেশ</span>
        </button>
      </div>

      {statusMsg && (
        <div className={`p-3.5 rounded-2xl text-xs flex items-center justify-between ${
          statusMsg.type === 'success'
            ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
            : 'bg-rose-50 border border-rose-200 text-rose-900'
        }`}>
          <div className="flex items-center gap-2">
            {statusMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600" />
            )}
            <span>{statusMsg.text}</span>
          </div>
          <button onClick={() => setStatusMsg(null)} className="text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        {/* Status Filter Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold w-full sm:w-auto">
          <button
            onClick={() => setStatusFilter('pending')}
            className={`px-3 py-1.5 rounded-lg transition ${
              statusFilter === 'pending' ? 'bg-white text-amber-800 shadow-xs' : 'text-slate-600'
            }`}
          >
            অপেক্ষমাণ ({requests.filter((r) => r.status === 'pending').length})
          </button>
          <button
            onClick={() => setStatusFilter('approved')}
            className={`px-3 py-1.5 rounded-lg transition ${
              statusFilter === 'approved' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600'
            }`}
          >
            অনুমোদিত ({requests.filter((r) => r.status === 'approved').length})
          </button>
          <button
            onClick={() => setStatusFilter('rejected')}
            className={`px-3 py-1.5 rounded-lg transition ${
              statusFilter === 'rejected' ? 'bg-white text-rose-800 shadow-xs' : 'text-slate-600'
            }`}
          >
            প্রত্যাখ্যাত ({requests.filter((r) => r.status === 'rejected').length})
          </button>
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg transition ${
              statusFilter === 'all' ? 'bg-white text-blue-800 shadow-xs' : 'text-slate-600'
            }`}
          >
            সকল ({requests.length})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="অভিভাবক বা স্টুডেন্ট আইডি..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
          />
        </div>
      </div>

      {/* Requests Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-700 mx-auto" />
            <p className="text-xs text-slate-500 font-bold">আবেদন লোড হচ্ছে...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <UserCheck className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-bold text-slate-700">কোনো অভিভাবক আবেদন পাওয়া যায়নি</p>
            <p className="text-[11px] text-slate-400">ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-700 uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">অভিভাবকের তথ্য</th>
                  <th className="py-3 px-4">শিক্ষার্থীর তথ্য ও আইডি</th>
                  <th className="py-3 px-4">সম্পর্ক</th>
                  <th className="py-3 px-4">আবেদনের তারিখ</th>
                  <th className="py-3 px-4 text-center">স্ট্যাটাস</th>
                  <th className="py-3 px-4 text-right">পদক্ষেপ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/80 transition">
                    {/* Guardian Info */}
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{req.guardianName}</p>
                      <p className="text-slate-500 font-sans flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{req.guardianPhone}</span>
                      </p>
                      {req.guardianEmail && (
                        <p className="text-[11px] text-slate-400 font-sans">{req.guardianEmail}</p>
                      )}
                    </td>

                    {/* Student Info */}
                    <td className="py-3 px-4">
                      <p className="font-bold text-emerald-800">{req.studentName}</p>
                      <p className="text-slate-600 font-sans font-bold flex items-center gap-1 mt-0.5">
                        <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
                        <span>ID: {req.studentId}</span>
                      </p>
                      {req.studentClass && (
                        <span className="text-[10px] text-slate-500">শ্রেণি: {req.studentClass}</span>
                      )}
                    </td>

                    {/* Relationship */}
                    <td className="py-3 px-4">
                      <span className="bg-slate-100 text-slate-800 font-semibold px-2 py-0.5 rounded text-[11px]">
                        {req.relationship === 'father' ? 'পিতা (Father)' : req.relationship === 'mother' ? 'মাতা (Mother)' : 'অভিভাবক'}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="py-3 px-4 text-slate-500 font-sans">
                      {req.requestedAt ? req.requestedAt.substring(0, 10) : '—'}
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                        req.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : req.status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}>
                        {req.status === 'approved' ? 'অনুমোদিত' : req.status === 'pending' ? 'অপেক্ষমাণ' : 'প্রত্যাখ্যাত'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleViewDetails(req)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="বিস্তারিত ও স্টুডেন্ট রেকর্ড যাচাই"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {req.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(req)}
                              disabled={actionLoading}
                              className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold text-[11px] transition flex items-center gap-1"
                              title="অনুমোদন করুন"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>অনুমোদন</span>
                            </button>
                            <button
                              onClick={() => {
                                setRejectingReqId(req.id);
                                setRejectReason('');
                              }}
                              disabled={actionLoading}
                              className="px-2 py-1 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-lg font-bold text-[11px] transition"
                              title="প্রত্যাখ্যান করুন"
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

      {/* MODAL 1: VIEW DETAILS & VERIFY STUDENT RECORD */}
      {selectedReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                <span>অভিভাবক আবেদন যাচাই ও পূর্ণাঙ্গ বিবরণ</span>
              </h3>
              <button
                onClick={() => setSelectedReq(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Guardian Info Box */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <p className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">১. আবেদনকারী অভিভাবক</p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-400">নাম:</span>
                  <p className="font-bold text-slate-900">{selectedReq.guardianName}</p>
                </div>
                <div>
                  <span className="text-slate-400">মোবাইল:</span>
                  <p className="font-bold text-slate-900 font-sans">{selectedReq.guardianPhone}</p>
                </div>
                <div>
                  <span className="text-slate-400">সম্পর্ক:</span>
                  <p className="font-bold text-slate-900">{selectedReq.relationship}</p>
                </div>
                <div>
                  <span className="text-slate-400">আবেদনের তারিখ:</span>
                  <p className="font-bold text-slate-900 font-sans">{selectedReq.requestedAt?.substring(0, 10)}</p>
                </div>
              </div>
            </div>

            {/* Student Verification Box */}
            <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <p className="font-bold text-emerald-950 uppercase tracking-wider text-[10px]">
                  ২. প্রাতিষ্ঠানিক স্টুডেন্ট ডাটাবেজ যাচাই (ERP Verification)
                </p>
                {verifyingStudent ? (
                  <span className="text-[10px] text-emerald-700 flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin" /> যাচাই হচ্ছে...
                  </span>
                ) : verifiedStudent ? (
                  <span className="text-[10px] bg-emerald-200 text-emerald-900 font-bold px-2 py-0.5 rounded">
                    ✓ শিক্ষার্থী রেকর্ড সঠিক
                  </span>
                ) : (
                  <span className="text-[10px] bg-amber-200 text-amber-900 font-bold px-2 py-0.5 rounded">
                    ⚠ সরাসরি রেকর্ড মেলেনি
                  </span>
                )}
              </div>

              {verifiedStudent ? (
                <div className="grid grid-cols-2 gap-2 text-emerald-900 pt-1">
                  <div>
                    <span className="text-emerald-700">ডাটাবেজের পুরো নাম:</span>
                    <p className="font-bold">{verifiedStudent.fullName}</p>
                  </div>
                  <div>
                    <span className="text-emerald-700">স্টুডেন্ট আইডি:</span>
                    <p className="font-bold font-sans">{verifiedStudent.studentId}</p>
                  </div>
                  <div>
                    <span className="text-emerald-700">শ্রেণি ও রোল:</span>
                    <p className="font-bold">{verifiedStudent.className} - রোল: {verifiedStudent.roll}</p>
                  </div>
                  <div>
                    <span className="text-emerald-700">ভর্তিতে রক্ষিত অভিভাবক:</span>
                    <p className="font-bold">{verifiedStudent.guardianName} ({verifiedStudent.guardianPhone})</p>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-amber-800 leading-relaxed pt-1">
                  স্টুডেন্ট আইডি ({selectedReq.studentId}) দিয়ে শিক্ষার্থীরা তালিকায় সরাসরি রেকর্ড পাওয়া যায়নি। অনুগ্রহ করে স্টুডেন্ট ম্যানেজমেন্ট থেকে আইডি মিলিয়ে দেখুন।
                </p>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setSelectedReq(null)}
                className="flex-1 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 transition"
              >
                বন্ধ করুন
              </button>
              {selectedReq.status === 'pending' && (
                <>
                  <button
                    onClick={() => {
                      setRejectingReqId(selectedReq.id);
                      setRejectReason('');
                    }}
                    className="px-4 py-2 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-xl font-bold text-xs transition"
                  >
                    প্রত্যাখ্যান
                  </button>
                  <button
                    onClick={() => handleApprove(selectedReq)}
                    disabled={actionLoading}
                    className="flex-1 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs transition flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>অনুমোদন করুন</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: REJECT REASON */}
      {rejectingReqId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900 text-rose-700 flex items-center gap-2">
                <XCircle className="w-5 h-5 text-rose-600" />
                <span>আবেদন প্রত্যাখ্যানের কারণ উল্লেখ করুন</span>
              </h3>
              <button
                onClick={() => setRejectingReqId(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRejectSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  প্রত্যাখ্যানের সুনির্দিষ্ট কারণ (অভিভাবক এটি দেখতে পাবেন) *
                </label>
                <textarea
                  required
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="যেমন: স্টুডেন্ট আইডি মেলেনি / তথ্যের অসঙ্গতি রয়েছে"
                  className="w-full p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectingReqId(null)}
                  className="flex-1 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="flex-1 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold transition disabled:opacity-50"
                >
                  {actionLoading ? 'প্রক্রিয়াকরণ হচ্ছে...' : 'প্রত্যাখ্যান নিশ্চিত করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
