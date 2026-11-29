import React, { useState } from 'react';
import { 
  X, 
  GraduationCap, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  User, 
  Phone, 
  MapPin, 
  Calendar, 
  Building, 
  FileText,
  Send,
  Sparkles
} from 'lucide-react';
import { usePublicTranslation } from '../../utils/publicTranslations';
import { submitAdmissionApplication } from '../../services/admissionApplicationService';

interface AdmissionApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdmissionApplicationModal: React.FC<AdmissionApplicationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { t, isBn } = usePublicTranslation();

  const [studentName, setStudentName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [presentAddress, setPresentAddress] = useState('');
  const [desiredDepartment, setDesiredDepartment] = useState('নূরানী বিভাগ');
  const [previousInstitution, setPreviousInstitution] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successTracking, setSuccessTracking] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!studentName.trim() || !fatherName.trim() || !guardianPhone.trim() || !presentAddress.trim()) {
      setErrorMsg(t.formValidationAlert);
      return;
    }

    setLoading(true);
    try {
      const res = await submitAdmissionApplication({
        studentName: studentName.trim(),
        dateOfBirth: dateOfBirth.trim() || undefined,
        fatherName: fatherName.trim(),
        motherName: motherName.trim() || undefined,
        guardianPhone: guardianPhone.trim(),
        presentAddress: presentAddress.trim(),
        desiredDepartment: desiredDepartment.trim(),
        previousInstitution: previousInstitution.trim() || undefined,
        additionalNotes: additionalNotes.trim() || undefined,
      });

      setSuccessTracking(res.trackingNumber);
    } catch (err: any) {
      console.error("Error submitting admission:", err);
      setErrorMsg(isBn ? 'আবেদন জমা দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।' : 'Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStudentName('');
    setDateOfBirth('');
    setFatherName('');
    setMotherName('');
    setGuardianPhone('');
    setPresentAddress('');
    setDesiredDepartment('নূরানী বিভাগ');
    setPreviousInstitution('');
    setAdditionalNotes('');
    setSuccessTracking(null);
    setErrorMsg(null);
    onClose();
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200 ${isBn ? 'font-bengali' : 'font-english'}`}>
      <div 
        className="bg-white rounded-3xl shadow-2xl border border-emerald-900/10 max-w-2xl w-full max-h-[90vh] overflow-y-auto transition-all scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0B382A] via-[#145A43] to-[#0B382A] p-6 text-white relative rounded-t-3xl">
          <button
            onClick={handleReset}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition focus:outline-none"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white p-1 flex items-center justify-center shadow-md shrink-0">
              <GraduationCap className="w-7 h-7 text-[#0B382A]" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#C6A04A] bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-[#C6A04A]/30">
                {t.brandName}
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-white mt-1">
                {t.admissionFormModalTitle}
              </h3>
            </div>
          </div>
          <p className="text-xs text-emerald-100/90 mt-2">
            {t.admissionFormSubtitle}
          </p>
        </div>

        {/* Success View */}
        {successTracking ? (
          <div className="p-8 text-center space-y-5 animate-in fade-in">
            <div className="w-16 h-16 bg-emerald-100 text-[#0B382A] rounded-2xl flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900">
              {t.formSuccessTitle}
            </h3>
            <div className="bg-[#F8F7F1] border-2 border-[#C6A04A] p-5 rounded-2xl max-w-md mx-auto space-y-2">
              <p className="text-xs text-slate-600">{t.formTrackingLabel}</p>
              <p className="text-2xl sm:text-3xl font-black text-[#0B382A] tracking-wider font-mono">
                {successTracking}
              </p>
              <p className="text-[11px] text-amber-900 font-medium">
                {t.formTrackingNote}
              </p>
            </div>
            <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
              {t.formSuccessMsg}
            </p>
            <div className="pt-2">
              <button
                onClick={handleReset}
                className="bg-[#0B382A] hover:bg-[#145A43] text-white font-bold px-8 py-3 rounded-xl text-sm transition shadow-md"
              >
                {isBn ? 'সম্পন্ন হয়েছে' : 'Done'}
              </button>
            </div>
          </div>
        ) : (
          /* Form View */
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5 text-xs">
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {t.formStudentName}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder={t.formStudentNamePh}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B382A] bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {t.formDob}
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B382A] bg-white font-sans"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {t.formFatherName}
                </label>
                <input
                  type="text"
                  required
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  placeholder={t.formFatherNamePh}
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B382A] bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {t.formMotherName}
                </label>
                <input
                  type="text"
                  value={motherName}
                  onChange={(e) => setMotherName(e.target.value)}
                  placeholder={t.formMotherNamePh}
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B382A] bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {t.formGuardianPhone}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="tel"
                    required
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    placeholder={t.formGuardianPhonePh}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B382A] bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {t.formDesiredDept}
                </label>
                <select
                  value={desiredDepartment}
                  onChange={(e) => setDesiredDepartment(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B382A] bg-white font-medium"
                >
                  <option value="নূরানী বিভাগ">{isBn ? '০১. নূরানী বিভাগ' : '01. Noorani Department'}</option>
                  <option value="নাজেরা বিভাগ">{isBn ? '০২. নাজেরা বিভাগ' : '02. Nazira Department'}</option>
                  <option value="হিফজ বিভাগ">{isBn ? '০৩. হিফজ বিভাগ' : '03. Hifz Department'}</option>
                  <option value="কিতাব বিভাগ">{isBn ? '০৪. কিতাব বিভাগ' : '04. Kitab Department'}</option>
                  <option value="দাওরায়ে হাদিস মাদানি নিসাব">{isBn ? '০৫. দাওরায়ে হাদিস মাদানি নিসাব (বেফাক)' : '05. Dawra-e-Hadith Madani Nisab'}</option>
                  <option value="জাতীয় শিক্ষাক্রম (প্লে-দ্বাদশ)">{isBn ? '০৬. জাতীয় শিক্ষাক্রম (প্লে-দ্বাদশ)' : '06. National Curriculum (Play-12)'}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {t.formAddress}
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={presentAddress}
                  onChange={(e) => setPresentAddress(e.target.value)}
                  placeholder={t.formAddressPh}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B382A] bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {t.formPrevSchool}
                </label>
                <input
                  type="text"
                  value={previousInstitution}
                  onChange={(e) => setPreviousInstitution(e.target.value)}
                  placeholder={t.formPrevSchoolPh}
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B382A] bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {t.formNotes}
                </label>
                <input
                  type="text"
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder={t.formNotesPh}
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B382A] bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0B382A] hover:bg-[#145A43] text-white font-bold py-3.5 rounded-xl shadow-md transition flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t.formSubmitting}</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 text-[#C6A04A]" />
                  <span>{t.formSubmitBtn}</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
