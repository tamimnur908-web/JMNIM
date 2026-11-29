import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { 
  Settings, 
  MapPin, 
  Clock, 
  Save, 
  CheckCircle, 
  Building, 
  Layers, 
  PlusCircle, 
  Trash2, 
  Edit3, 
  AlertTriangle,
  Receipt,
  Sparkles,
  PenTool,
  Upload,
  Type,
  RotateCcw,
  ShieldCheck,
  Eye,
  FileCheck2,
  CalendarDays,
  Calendar,
  X,
  History,
  AlertCircle,
  Globe
} from 'lucide-react';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../config/firebase';
import { GpsMapPicker } from '../components/GpsMapPicker';
import { SignaturePad } from '../components/SignaturePad';
import { PublicWebsiteSettingsSection } from './admin/PublicWebsiteSettingsSection';
import { AuthoritySignatureBlock } from '../components/AuthoritySignatureBlock';
import { formatNumber, formatBDT } from '../utils/formatters';
import { MadrasaClass, Section, FeePricingMethod, SpecialHoliday, AutoHolidayRecord } from '../types';
import { 
  fetchClasses, 
  fetchSections, 
  createClass, 
  updateClass, 
  removeClass, 
  createSection, 
  removeSection 
} from '../utils/classManager';
import { logAudit } from '../utils/auditLogger';

export const SettingsPage: React.FC<{ initialTab?: 'profile' | 'fees' | 'classes' | 'signatory' | 'holidays' | 'website' }> = ({ initialTab }) => {
  const { t, language } = useLanguage();
  const { settings, updateSettings } = useSettings();
  const { currentUser, role } = useAuth();
  const isBn = language === 'bn';

  const [activeTab, setActiveTab] = useState<'profile' | 'fees' | 'classes' | 'signatory' | 'holidays' | 'website'>(initialTab || 'profile');

  // Weekly Holiday & Auto-Holiday Cutoff Settings
  const [selectedWeeklyHoliday, setSelectedWeeklyHoliday] = useState<string>(
    settings.weeklyHolidays?.[0] || 'Friday'
  );
  const [attendanceCutoffTime, setAttendanceCutoffTime] = useState<string>(
    settings.attendanceCutoffTime || '12:00'
  );
  const [savingWeeklyHoliday, setSavingWeeklyHoliday] = useState(false);

  // Special Holiday Management
  const [specialHolidays, setSpecialHolidays] = useState<SpecialHoliday[]>([]);
  const [loadingHolidays, setLoadingHolidays] = useState(false);
  const [showHolidayModal, setShowHolidayModal] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<SpecialHoliday | null>(null);
  const [holidayForm, setHolidayForm] = useState({
    name: '',
    startDate: '',
    endDate: '',
    reason: 'ঈদ',
    description: ''
  });
  const [savingHoliday, setSavingHoliday] = useState(false);

  // Auto Holidays Management & Overrides
  const [autoHolidays, setAutoHolidays] = useState<AutoHolidayRecord[]>([]);
  const [selectedAutoHolidayForOverride, setSelectedAutoHolidayForOverride] = useState<AutoHolidayRecord | null>(null);
  const [overrideReason, setOverrideReason] = useState('');
  const [submittingOverride, setSubmittingOverride] = useState(false);

  // Signatory State (Requirement: Muhtamim / Head Accountant Signature)
  const [signatoryName, setSignatoryName] = useState(settings.authorizedSignatoryName || 'মাওলানা তামিম নূর');
  const [signatoryTitle, setSignatoryTitle] = useState(settings.authorizedSignatoryTitle || 'মুহতামিম / প্রধান হিসাবরক্ষক');
  const [signatureType, setSignatureType] = useState<'drawn' | 'image' | 'text'>(
    settings.authorizedSignatoryType || 'text'
  );
  const [signatureDataUrl, setSignatureDataUrl] = useState<string>(settings.authorizedSignatorySignatureUrl || '');
  const [sealUrl, setSealUrl] = useState<string>(settings.authorizedSignatorySealUrl || '');
  const [savingSignatory, setSavingSignatory] = useState(false);

  // Form Data for Profile & GPS
  const [formData, setFormData] = useState({
    institutionName: settings.institutionName,
    institutionNameEn: settings.institutionNameEn,
    establishedYear: settings.establishedYear,
    address: settings.address,
    phone: settings.phone,
    email: settings.email,
    gpsLat: settings.gpsLat,
    gpsLng: settings.gpsLng,
    allowedRadiusMeters: settings.allowedRadiusMeters,
    dailyCheckInTime: settings.dailyCheckInTime,
    dailyCheckOutTime: settings.dailyCheckOutTime,
    lateGraceMinutes: settings.lateGraceMinutes,
    autoCheckOutEnabled: settings.autoCheckOutEnabled ?? true,
    autoCheckOutWaitingMinutes: settings.autoCheckOutWaitingMinutes ?? 30,
    autoCheckOutNotifyAdmin: settings.autoCheckOutNotifyAdmin ?? true,
    autoCheckOutNotifyTeacher: settings.autoCheckOutNotifyTeacher ?? true,
    missedCheckOutNotifyAdmin: settings.missedCheckOutNotifyAdmin ?? true,
    missedCheckOutNotifyTeacher: settings.missedCheckOutNotifyTeacher ?? true,
  });

  // Fee Pricing Model
  const [feePricingMethod, setFeePricingMethod] = useState<FeePricingMethod>(settings.feePricingMethod || 'general');
  const [generalFees, setGeneralFees] = useState({
    residential: settings.generalFees?.residential || 3500,
    non_residential: settings.generalFees?.non_residential || 1500,
    day_care: settings.generalFees?.day_care || 2200,
  });

  // Class & Section Management
  const [classes, setClasses] = useState<MadrasaClass[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [loadingClasses, setLoadingClasses] = useState(false);

  // New Class Form
  const [newClassName, setNewClassName] = useState('');
  const [newClassNameEn, setNewClassNameEn] = useState('');
  const [newClassOrder, setNewClassOrder] = useState(1);
  const [newClassFees, setNewClassFees] = useState({ residential: 3500, non_residential: 1500, day_care: 2200 });

  // Edit Class Form
  const [editingClass, setEditingClass] = useState<MadrasaClass | null>(null);

  // Section Management
  const [selectedClassForSection, setSelectedClassForSection] = useState<string>('');
  const [newSectionName, setNewSectionName] = useState('');

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadClassesAndSections = async () => {
    setLoadingClasses(true);
    try {
      const cls = await fetchClasses();
      setClasses(cls);
      if (cls.length > 0 && !selectedClassForSection) {
        setSelectedClassForSection(cls[0].id);
      }
      const sec = await fetchSections();
      setSections(sec);
    } catch (err) {
      console.warn("Error loading classes:", err);
    } finally {
      setLoadingClasses(false);
    }
  };

  const loadHolidays = async () => {
    setLoadingHolidays(true);
    try {
      const sSnap = await getDocs(query(collection(db, 'special_holidays'), orderBy('startDate', 'desc')));
      const sList: SpecialHoliday[] = [];
      sSnap.forEach(d => sList.push({ id: d.id, ...d.data() } as SpecialHoliday));
      setSpecialHolidays(sList);

      const aSnap = await getDocs(query(collection(db, 'auto_holidays'), orderBy('date', 'desc')));
      const aList: AutoHolidayRecord[] = [];
      aSnap.forEach(d => aList.push({ id: d.id, ...d.data() } as AutoHolidayRecord));
      setAutoHolidays(aList);
    } catch (err) {
      console.warn("Could not load holidays:", err);
    } finally {
      setLoadingHolidays(false);
    }
  };

  useEffect(() => {
    loadClassesAndSections();
    loadHolidays();
  }, []);

  const handleSaveWeeklyHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingWeeklyHoliday(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await updateSettings({
        weeklyHolidays: [selectedWeeklyHoliday],
        attendanceCutoffTime
      });
      await logAudit({
        action: 'Updated Weekly Holiday Settings',
        module: 'Institution Settings',
        performedBy: currentUser?.displayName || 'Admin',
        performedByRole: role || 'admin',
        performedByUid: currentUser?.uid,
        details: `সাপ্তাহিক ছুটি: ${selectedWeeklyHoliday}, কাট-অফ সময়: ${attendanceCutoffTime}`
      });
      setSuccessMsg(isBn ? 'সাপ্তাহিক ছুটি ও কাট-অফ সেটিংস সংরক্ষিত হয়েছে।' : 'Weekly holiday settings saved.');
    } catch (err: any) {
      setErrorMsg(err.message || 'সেটিংস সংরক্ষণে ব্যর্থ হয়েছে');
    } finally {
      setSavingWeeklyHoliday(false);
    }
  };

  const handleOpenAddHoliday = () => {
    setEditingHoliday(null);
    setHolidayForm({
      name: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      reason: 'ঈদ',
      description: ''
    });
    setShowHolidayModal(true);
  };

  const handleOpenEditHoliday = (h: SpecialHoliday) => {
    setEditingHoliday(h);
    setHolidayForm({
      name: h.name,
      startDate: h.startDate,
      endDate: h.endDate,
      reason: h.reason,
      description: h.description || ''
    });
    setShowHolidayModal(true);
  };

  const handleSaveSpecialHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!holidayForm.name.trim() || !holidayForm.startDate || !holidayForm.endDate) {
      alert(isBn ? 'অনুগ্রহ করে ছুটির নাম এবং তারিখ নির্ধারণ করুন।' : 'Please enter holiday name and dates.');
      return;
    }
    if (holidayForm.startDate > holidayForm.endDate) {
      alert(isBn ? 'শুরুর তারিখ অবশ্যই শেষের তারিখের আগে বা সমান হতে হবে।' : 'Start date must be before or equal to end date.');
      return;
    }

    setSavingHoliday(true);
    try {
      if (editingHoliday) {
        await updateDoc(doc(db, 'special_holidays', editingHoliday.id), {
          ...holidayForm,
          updatedAt: new Date().toISOString(),
          updatedBy: currentUser?.displayName || 'Admin'
        });
        await logAudit({
          action: 'Special Holiday Updated',
          module: 'Holiday Management',
          performedBy: currentUser?.displayName || 'Admin',
          performedByRole: role || 'admin',
          performedByUid: currentUser?.uid,
          details: `${holidayForm.name} (${holidayForm.startDate} to ${holidayForm.endDate})`
        });
      } else {
        await addDoc(collection(db, 'special_holidays'), {
          ...holidayForm,
          createdAt: new Date().toISOString(),
          createdBy: currentUser?.displayName || 'Admin'
        });
        await logAudit({
          action: 'Special Holiday Created',
          module: 'Holiday Management',
          performedBy: currentUser?.displayName || 'Admin',
          performedByRole: role || 'admin',
          performedByUid: currentUser?.uid,
          details: `${holidayForm.name} (${holidayForm.startDate} to ${holidayForm.endDate})`
        });
      }
      setShowHolidayModal(false);
      await loadHolidays();
    } catch (err: any) {
      alert(isBn ? 'ছুটি সংরক্ষণে ত্রুটি: ' + err.message : 'Failed to save holiday: ' + err.message);
    } finally {
      setSavingHoliday(false);
    }
  };

  const handleDeleteSpecialHoliday = async (id: string, name: string) => {
    if (!window.confirm(isBn ? `'${name}' ছুটিটি কি আপনি মুছে ফেলতে চান?` : `Are you sure you want to delete '${name}'?`)) {
      return;
    }
    try {
      await deleteDoc(doc(db, 'special_holidays', id));
      await logAudit({
        action: 'Special Holiday Deleted',
        module: 'Holiday Management',
        performedBy: currentUser?.displayName || 'Admin',
        performedByRole: role || 'admin',
        performedByUid: currentUser?.uid,
        details: `Deleted holiday: ${name}`
      });
      await loadHolidays();
    } catch (err: any) {
      alert(isBn ? 'মুছে ফেলতে ব্যর্থ: ' + err.message : 'Delete failed: ' + err.message);
    }
  };

  const handleOverrideAutoHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAutoHolidayForOverride || !overrideReason.trim()) {
      alert(isBn ? 'অনুগ্রহ করে সংশোধনের কারণ লিখুন।' : 'Please enter override reason.');
      return;
    }
    setSubmittingOverride(true);
    try {
      await updateDoc(doc(db, 'auto_holidays', selectedAutoHolidayForOverride.id), {
        status: 'overridden',
        overriddenBy: currentUser?.uid || '',
        overriddenByName: currentUser?.displayName || 'Admin',
        overriddenAt: new Date().toISOString(),
        overrideReason: overrideReason.trim()
      });
      await logAudit({
        action: 'Auto Holiday Overridden',
        module: 'Holiday Management',
        performedBy: currentUser?.displayName || 'Admin',
        performedByRole: role || 'admin',
        performedByUid: currentUser?.uid,
        details: `Date: ${selectedAutoHolidayForOverride.date}, Reason: ${overrideReason.trim()}`
      });
      setSelectedAutoHolidayForOverride(null);
      setOverrideReason('');
      await loadHolidays();
    } catch (err: any) {
      alert(isBn ? 'সংশোধনে ত্রুটি: ' + err.message : 'Override failed: ' + err.message);
    } finally {
      setSubmittingOverride(false);
    }
  };

  useEffect(() => {
    setSignatoryName(settings.authorizedSignatoryName || 'মাওলানা তামিম নূর');
    setSignatoryTitle(settings.authorizedSignatoryTitle || 'মুহতামিম / প্রধান হিসাবরক্ষক');
    setSignatureType(settings.authorizedSignatoryType || (settings.authorizedSignatorySignatureUrl ? 'image' : 'text'));
    setSignatureDataUrl(settings.authorizedSignatorySignatureUrl || '');
    setSealUrl(settings.authorizedSignatorySealUrl || '');
  }, [settings]);

  const handleSaveSignatory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signatoryName.trim()) {
      setErrorMsg(isBn ? 'স্বাক্ষরকারীর নাম আবশ্যক!' : 'Signatory name is required!');
      return;
    }

    setSavingSignatory(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const now = new Date().toISOString();
      await updateSettings({
        authorizedSignatoryName: signatoryName.trim(),
        authorizedSignatoryTitle: signatoryTitle.trim() || 'মুহতামিম / প্রধান হিসাবরক্ষক',
        authorizedSignatoryType: signatureType,
        authorizedSignatorySignatureUrl: signatureType === 'text' ? '' : signatureDataUrl,
        authorizedSignatorySealUrl: sealUrl,
        authorizedSignatoryUpdatedBy: currentUser?.displayName || 'Admin',
        authorizedSignatoryUpdatedAt: now
      });

      await logAudit({
        action: 'Authority Signature Updated',
        module: 'Settings',
        recordId: 'institution_settings_default',
        recordType: 'InstitutionSettings',
        performedBy: currentUser?.displayName || 'Admin',
        performedByRole: role || 'admin',
        performedByUid: currentUser?.uid,
        details: `মুহতামিম ও কর্তৃপক্ষের স্বাক্ষর সেটিংস হালনাগাদ: নাম: "${signatoryName}", পদবি: "${signatoryTitle}", মাধ্যম: "${signatureType}"`
      });

      setSuccessMsg(isBn ? 'কর্তৃপক্ষের স্বাক্ষর ও সিল সফলভাবে সংরক্ষিত হয়েছে!' : 'Authority signature and seal saved successfully!');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error saving authority signature.');
    } finally {
      setSavingSignatory(false);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      await updateSettings({
        ...formData,
        gpsLat: Number(formData.gpsLat),
        gpsLng: Number(formData.gpsLng),
        allowedRadiusMeters: Number(formData.allowedRadiusMeters),
        lateGraceMinutes: Number(formData.lateGraceMinutes),
        autoCheckOutWaitingMinutes: Number(formData.autoCheckOutWaitingMinutes || 30),
      });

      await logAudit({
        action: 'Institution Settings Updated',
        module: 'Institution Settings',
        performedBy: currentUser?.displayName || 'Admin',
        performedByRole: role || 'admin',
        performedByUid: currentUser?.uid,
        details: 'মাদরাসার সাধারণ পরিচিতি ও জিপিএস স্থানাঙ্ক হালনাগাদ করা হয়েছে।'
      });

      setSuccessMsg(t.settingsSavedSuccess);
    } catch (err: any) {
      setErrorMsg((isBn ? 'সংরক্ষণে ব্যর্থ: ' : 'Failed to save: ') + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleFeeSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      await updateSettings({
        feePricingMethod,
        generalFees: {
          residential: Number(generalFees.residential),
          non_residential: Number(generalFees.non_residential),
          day_care: Number(generalFees.day_care),
        }
      });

      await logAudit({
        action: 'Fee Pricing Rules Updated',
        module: 'Institution Settings',
        performedBy: currentUser?.displayName || 'Admin',
        performedByRole: role || 'admin',
        performedByUid: currentUser?.uid,
        details: `ফি নির্ধারণ পদ্ধতি পরিবর্তন: ${feePricingMethod}, সাধারণ ডিফল্ট রেট হালনাগাদ করা হয়েছে।`
      });

      setSuccessMsg(isBn ? 'ফি নির্ধারণ পদ্ধতি ও ডিফল্ট রেট সফলভাবে সংরক্ষিত হয়েছে!' : 'Fee pricing rules saved successfully!');
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Add Class Handler
  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;
    try {
      await createClass({
        name: newClassName.trim(),
        nameEn: newClassNameEn.trim() || undefined,
        order: Number(newClassOrder) || (classes.length + 1),
        fees: newClassFees
      });

      await logAudit({
        action: 'Class Created',
        module: 'Class Management',
        performedBy: currentUser?.displayName || 'Admin',
        performedByRole: role || 'admin',
        performedByUid: currentUser?.uid,
        details: `নতুন শ্রেণি তৈরি: "${newClassName.trim()}"`
      });

      setNewClassName('');
      setNewClassNameEn('');
      setNewClassOrder(classes.length + 2);
      await loadClassesAndSections();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Edit Class Handler
  const handleUpdateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClass) return;
    try {
      await updateClass(editingClass.id, {
        name: editingClass.name,
        nameEn: editingClass.nameEn,
        order: editingClass.order,
        fees: editingClass.fees
      });

      setEditingClass(null);
      await loadClassesAndSections();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Delete Class Handler (Protected against linked records)
  const handleDeleteClass = async (classId: string, className: string) => {
    if (!window.confirm(isBn ? `আপনি কি নিশ্চিতভাবে "${className}" ক্লাসটি মুছে ফেলতে চান?` : `Are you sure you want to remove "${className}"?`)) return;

    try {
      const result = await removeClass(classId);
      if (!result.success) {
        alert(result.message);
        return;
      }

      await logAudit({
        action: 'Class Deleted',
        module: 'Class Management',
        performedBy: currentUser?.displayName || 'Admin',
        performedByRole: role || 'admin',
        performedByUid: currentUser?.uid,
        details: `শ্রেণি মুছে ফেলা হয়েছে: "${className}"`
      });

      await loadClassesAndSections();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Add Section Handler
  const handleAddSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassForSection || !newSectionName.trim()) return;

    try {
      await createSection(selectedClassForSection, newSectionName.trim());
      setNewSectionName('');
      await loadClassesAndSections();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Delete Section Handler (Protected)
  const handleDeleteSection = async (secId: string, secName: string) => {
    if (!window.confirm(isBn ? `আপনি কি "${secName}" শাখাটি মুছে ফেলতে চান?` : `Delete section "${secName}"?`)) return;
    try {
      const result = await removeSection(secId);
      if (!result.success) {
        alert(result.message);
        return;
      }
      await loadClassesAndSections();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Page Title */}
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center space-x-2">
          <Settings className="w-5 h-5 text-blue-600" />
          <span>{isBn ? 'প্রতিষ্ঠান ও সিস্টেম কনফিগারেশন' : 'Institution & System Settings'}</span>
        </h2>
        <p className="text-xs text-slate-500">
          {isBn 
            ? 'মাদরাসার পরিচিতি, জিপিএস জিওফেন্স, ফ্লেক্সিবল মাসিক ফি পলিসি এবং শ্রেণি ও শাখা নিয়ন্ত্রণ' 
            : 'Institution profile, geofence, dynamic classes, and flexible fee rules'}
        </p>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-lg text-xs flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Settings Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-3 sm:px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'profile'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building className="w-4 h-4 shrink-0" />
          <span>{isBn ? 'মাদরাসা পরিচিতি ও জিপিএস জিওফেন্স' : 'Profile & GPS Geofence'}</span>
        </button>

        <button
          onClick={() => setActiveTab('fees')}
          className={`px-3 sm:px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'fees'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Receipt className="w-4 h-4 shrink-0" />
          <span>{isBn ? 'ডিফল্ট মাসিক ফি পলিসি' : 'Default Fee Policy'}</span>
        </button>

        <button
          onClick={() => setActiveTab('classes')}
          className={`px-3 sm:px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'classes'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="w-4 h-4 shrink-0" />
          <span>{isBn ? 'শ্রেণি ও শাখা ব্যবস্থাপনা' : 'Classes & Sections'}</span>
        </button>

        <button
          onClick={() => setActiveTab('signatory')}
          className={`px-3 sm:px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'signatory'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <PenTool className="w-4 h-4 shrink-0" />
          <span>{isBn ? 'মুহতামিমের স্বাক্ষর ও সিল' : 'Authority Signature & Seal'}</span>
        </button>

        <button
          onClick={() => setActiveTab('holidays')}
          className={`px-3 sm:px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'holidays'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CalendarDays className="w-4 h-4 shrink-0" />
          <span>{isBn ? 'ছুটি ও ক্যালেন্ডার পলিসি' : 'Holidays & Calendar'}</span>
        </button>

        <button
          onClick={() => setActiveTab('website')}
          className={`px-3 sm:px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'website'
              ? 'border-emerald-600 text-emerald-800 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Globe className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{isBn ? 'পাবলিক ওয়েবসাইট সেটিংস' : 'Website Settings'}</span>
        </button>
      </div>

      {/* TAB 1: Profile & GPS Geofence */}
      {activeTab === 'profile' && (
        <form onSubmit={handleProfileSubmit} className="space-y-6">
          {/* Madrasa Basic Information */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2 border-b border-slate-100 pb-2">
              <Building className="w-4 h-4 text-blue-600" />
              <span>{t.institutionProfile}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.nameBangla}</label>
                <input
                  type="text"
                  value={formData.institutionName}
                  onChange={(e) => setFormData({ ...formData, institutionName: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.nameEnglish}</label>
                <input
                  type="text"
                  value={formData.institutionNameEn}
                  onChange={(e) => setFormData({ ...formData, institutionNameEn: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.address}</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.establishedYear}</label>
                <input
                  type="text"
                  value={formData.establishedYear}
                  onChange={(e) => setFormData({ ...formData, establishedYear: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.phone}</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.email}</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* GPS Map Picker */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2 border-b border-slate-100 pb-2">
              <MapPin className="w-4 h-4 text-blue-600" />
              <span>{t.gpsMapPickerTitle}</span>
            </h3>

            <GpsMapPicker
              lat={formData.gpsLat}
              lng={formData.gpsLng}
              radius={formData.allowedRadiusMeters}
              onChange={(lat, lng) => setFormData({ ...formData, gpsLat: lat, gpsLng: lng })}
              onRadiusChange={(radius) => setFormData({ ...formData, allowedRadiusMeters: radius })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.madrasaLatInput}</label>
                <input
                  type="number"
                  step="any"
                  value={formData.gpsLat}
                  onChange={(e) => setFormData({ ...formData, gpsLat: Number(e.target.value) })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.madrasaLngInput}</label>
                <input
                  type="number"
                  step="any"
                  value={formData.gpsLng}
                  onChange={(e) => setFormData({ ...formData, gpsLng: Number(e.target.value) })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.allowedRadiusInput}</label>
                <input
                  type="number"
                  value={formData.allowedRadiusMeters}
                  onChange={(e) => setFormData({ ...formData, allowedRadiusMeters: Number(e.target.value) })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Shift Timings */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2 border-b border-slate-100 pb-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>{t.shiftTimingsAndPolicy}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.dailyCheckInInput}</label>
                <input
                  type="time"
                  value={formData.dailyCheckInTime}
                  onChange={(e) => setFormData({ ...formData, dailyCheckInTime: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.dailyCheckOutInput}</label>
                <input
                  type="time"
                  value={formData.dailyCheckOutTime}
                  onChange={(e) => setFormData({ ...formData, dailyCheckOutTime: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t.lateGraceInput}</label>
                <input
                  type="number"
                  value={formData.lateGraceMinutes}
                  onChange={(e) => setFormData({ ...formData, lateGraceMinutes: Number(e.target.value) })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            {/* Auto Check-out & Missed Check-out System (Requirement 4 & 5) */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span>{isBn ? 'স্বয়ংক্রিয় চেক-আউট (Auto Check-Out) ও নোটিফিকেশন কনফিগারেশন' : 'Automatic Check-Out & Missed Check-out Settings'}</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {isBn 
                      ? 'শিক্ষক নির্ধারিত সময়ে চেক-আউট না করলে মিসড চেক-আউট নোটিফিকেশন প্রেরণ এবং অতিরিক্ত সময় পর অটো চেক-আউট কার্যকর করার নিয়মাবলী।' 
                      : 'Configure automatic check-out threshold and missed check-out notification rules.'}
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.autoCheckOutEnabled}
                    onChange={(e) => setFormData({ ...formData, autoCheckOutEnabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-600"></div>
                  <span className="ml-2 text-xs font-bold text-slate-700">
                    {formData.autoCheckOutEnabled ? (isBn ? 'সক্রিয়' : 'Enabled') : (isBn ? 'নিষ্ক্রিয়' : 'Disabled')}
                  </span>
                </label>
              </div>

              {formData.autoCheckOutEnabled && (
                <div className="p-3.5 bg-amber-50/60 rounded-xl border border-amber-200/70 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-800 mb-1">
                        {isBn ? 'অতিরিক্ত অটো চেক-আউট অপেক্ষার সময় (মিনিট):' : 'Additional Waiting Period (Minutes):'}
                      </label>
                      <input
                        type="number"
                        min="5"
                        max="240"
                        value={formData.autoCheckOutWaitingMinutes}
                        onChange={(e) => setFormData({ ...formData, autoCheckOutWaitingMinutes: Number(e.target.value) })}
                        className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 bg-white"
                        required
                      />
                      <p className="text-[10px] text-slate-500 mt-1">
                        {isBn 
                          ? `উদাহরণ: নির্ধারিত প্রস্থান ${formData.dailyCheckOutTime} হলে এবং +${formData.autoCheckOutWaitingMinutes} মিনিট অপেক্ষার পর শিক্ষক চেক-আউট না করলে স্বয়ংক্রিয়ভাবে সেশন ক্লোজ হবে।`
                          : `E.g., if checkout is ${formData.dailyCheckOutTime}, attendance auto-closes after +${formData.autoCheckOutWaitingMinutes} mins.`}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-slate-800">
                        {isBn ? 'নোটিফিকেশন অনুমতি সেটিংস:' : 'Notification Settings:'}
                      </label>
                      <div className="space-y-1.5 text-xs text-slate-700">
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.missedCheckOutNotifyAdmin}
                            onChange={(e) => setFormData({ ...formData, missedCheckOutNotifyAdmin: e.target.checked })}
                            className="w-3.5 h-3.5 rounded text-amber-600 focus:ring-0"
                          />
                          <span>{isBn ? 'মিসড চেক-আউট হলে অ্যাডমিনদের নোটিফিকেশন দিন' : 'Notify Admins on Missed Check-Out'}</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.missedCheckOutNotifyTeacher}
                            onChange={(e) => setFormData({ ...formData, missedCheckOutNotifyTeacher: e.target.checked })}
                            className="w-3.5 h-3.5 rounded text-amber-600 focus:ring-0"
                          />
                          <span>{isBn ? 'মিসড চেক-আউট হলে সংশ্লিষ্ট শিক্ষককে সতর্কবার্তা দিন' : 'Notify Teacher on Missed Check-Out'}</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.autoCheckOutNotifyAdmin}
                            onChange={(e) => setFormData({ ...formData, autoCheckOutNotifyAdmin: e.target.checked })}
                            className="w-3.5 h-3.5 rounded text-amber-600 focus:ring-0"
                          />
                          <span>{isBn ? 'অটো চেক-আউট কার্যকর হলে অ্যাডমিনদের রিপোর্ট নোটিফিকেশন দিন' : 'Notify Admins on Auto Check-Out'}</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.autoCheckOutNotifyTeacher}
                            onChange={(e) => setFormData({ ...formData, autoCheckOutNotifyTeacher: e.target.checked })}
                            className="w-3.5 h-3.5 rounded text-amber-600 focus:ring-0"
                          />
                          <span>{isBn ? 'অটো চেক-আউট কার্যকর হলে শিক্ষককে কনফার্মেশন দিন' : 'Notify Teacher on Auto Check-Out'}</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center space-x-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white text-xs font-bold rounded-lg shadow-sm transition"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? t.saving : t.saveSettings}</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: Flexible Monthly Fee Policy (Requirement 4) */}
      {activeTab === 'fees' && (
        <form onSubmit={handleFeeSettingsSubmit} className="space-y-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <Receipt className="w-4 h-4 text-blue-600" />
                <span>{isBn ? 'মাসিক ফি পলিসি ও নির্ধারণ পদ্ধতি' : 'Monthly Fee Pricing System'}</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {isBn 
                  ? 'অ্যাডমিন হিসেবে আপনি সাধারণ ডিফল্ট ফি (Method A) অথবা শ্রেণিভিত্তিক ডিফল্ট ফি (Method B) বেছে নিতে পারেন।' 
                  : 'Choose between General Default Rates (Method A) or Class-wise Default Rates (Method B).'}
              </p>
            </div>

            {/* Pricing Method Selector (Method A vs Method B) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setFeePricingMethod('general')}
                className={`p-4 rounded-xl border text-left transition ${
                  feePricingMethod === 'general'
                    ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-500/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center space-x-2 font-bold text-xs text-slate-900">
                  <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    feePricingMethod === 'general' ? 'border-blue-600 bg-blue-600' : 'border-slate-400'
                  }`}>
                    {feePricingMethod === 'general' && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </span>
                  <span>{isBn ? 'পদ্ধতি ক: সাধারণ ডিফল্ট ফি (Method A)' : 'Method A: General Default Fee'}</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-2 pl-6">
                  {isBn 
                    ? 'আবাসিক, অনাবাসিক এবং ডে-কেয়ারের জন্য একটি সুনির্দিষ্ট একক ডিফল্ট হার থাকবে যা সকল শ্রেণির জন্য প্রযোজ্য।' 
                    : 'One uniform default rate for Residential, Non-Residential and Day-care applied to all classes.'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setFeePricingMethod('class_wise')}
                className={`p-4 rounded-xl border text-left transition ${
                  feePricingMethod === 'class_wise'
                    ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-500/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center space-x-2 font-bold text-xs text-slate-900">
                  <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    feePricingMethod === 'class_wise' ? 'border-blue-600 bg-blue-600' : 'border-slate-400'
                  }`}>
                    {feePricingMethod === 'class_wise' && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </span>
                  <span>{isBn ? 'পদ্ধতি খ: শ্রেণিভিত্তিক ডিফল্ট ফি (Method B)' : 'Method B: Class-wise Default Fee'}</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-2 pl-6">
                  {isBn 
                    ? 'প্রতিটি ক্লাসের নিজস্ব আলাদা আবাসিক, অনাবাসিক ও ডে-কেয়ার রেট থাকবে। (শ্রেণি ট্যাব থেকে শ্রেণিভিত্তিক রেট সেট করুন)' 
                    : 'Each class has its own tailored Residential, Non-Residential, and Day-care monthly rates.'}
                </p>
              </button>
            </div>

            {/* General Default Rates Box */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
              <h4 className="text-xs font-bold text-slate-800 flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>{isBn ? 'সার্বজনীন ডিফল্ট মাসিক ফি হার (General Default Rates)' : 'General Default Monthly Rates'}</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isBn ? '১. আবাসিক ডিফল্ট ফি (৳)' : 'Residential Monthly Fee (BDT)'}
                  </label>
                  <input
                    type="number"
                    value={generalFees.residential}
                    onChange={(e) => setGeneralFees({ ...generalFees, residential: Number(e.target.value) })}
                    className="w-full text-xs font-bold px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isBn ? '২. অনাবাসিক ডিফল্ট ফি (৳)' : 'Non-Residential Monthly Fee (BDT)'}
                  </label>
                  <input
                    type="number"
                    value={generalFees.non_residential}
                    onChange={(e) => setGeneralFees({ ...generalFees, non_residential: Number(e.target.value) })}
                    className="w-full text-xs font-bold px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isBn ? '৩. ডে-কেয়ার ডিফল্ট ফি (৳)' : 'Day-care Monthly Fee (BDT)'}
                  </label>
                  <input
                    type="number"
                    value={generalFees.day_care}
                    onChange={(e) => setGeneralFees({ ...generalFees, day_care: Number(e.target.value) })}
                    className="w-full text-xs font-bold px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <p className="text-[11px] text-slate-500">
                {isBn 
                  ? 'নতুন শিক্ষার্থী ভর্তির সময় এই রেটগুলো স্বয়ংক্রিয়ভাবে লোড হবে। প্রতিটি শিক্ষার্থীর জন্য আলাদা ছাড় বা ওভাররাইড করার সুবিধাও থাকবে।' 
                  : 'These rates load automatically during student admission, and can still be overridden individually.'}
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center space-x-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white text-xs font-bold rounded-lg shadow-sm transition"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? t.saving : (isBn ? 'ফি পলিসি সংরক্ষণ করুন' : 'Save Fee Policy')}</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: Dynamic Class & Section Management (Requirement 2) */}
      {activeTab === 'classes' && (
        <div className="space-y-6">
          {/* Add New Class Form */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2 border-b border-slate-100 pb-2">
              <PlusCircle className="w-4 h-4 text-blue-600" />
              <span>{isBn ? 'নতুন জামাত / শ্রেণি তৈরি করুন' : 'Create New Class'}</span>
            </h3>

            <form onSubmit={handleAddClass} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold mb-1">{isBn ? 'শ্রেণির নাম (বাংলায়) *' : 'Class Name (Bangla) *'}</label>
                  <input
                    type="text"
                    value={newClassName}
                    onChange={(e) => setNewClassName(e.target.value)}
                    placeholder="যেমন: শরহে বেকায়া"
                    className="w-full px-3 py-1.5 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">{isBn ? 'শ্রেণির নাম (ইংরেজিতে)' : 'Class Name (English)'}</label>
                  <input
                    type="text"
                    value={newClassNameEn}
                    onChange={(e) => setNewClassNameEn(e.target.value)}
                    placeholder="Sharhe Beqaya"
                    className="w-full px-3 py-1.5 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">{isBn ? 'ক্রম / সিরিয়াল' : 'Order'}</label>
                  <input
                    type="number"
                    value={newClassOrder}
                    onChange={(e) => setNewClassOrder(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border rounded-lg"
                  />
                </div>
              </div>

              {/* Class-wise fee rates for Method B */}
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="font-bold text-[11px] text-slate-700 block mb-2">
                  {isBn ? 'শ্রেণিভিত্তিক ডিফল্ট মাসিক ফি (Method B এর জন্য প্রযোজ্য):' : 'Class-wise Default Rates (For Method B):'}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-500">আবাসিক (৳)</label>
                    <input
                      type="number"
                      value={newClassFees.residential}
                      onChange={(e) => setNewClassFees({ ...newClassFees, residential: Number(e.target.value) })}
                      className="w-full px-2 py-1 border rounded text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500">অনাবাসিক (৳)</label>
                    <input
                      type="number"
                      value={newClassFees.non_residential}
                      onChange={(e) => setNewClassFees({ ...newClassFees, non_residential: Number(e.target.value) })}
                      className="w-full px-2 py-1 border rounded text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500">ডে-কেয়ার (৳)</label>
                    <input
                      type="number"
                      value={newClassFees.day_care}
                      onChange={(e) => setNewClassFees({ ...newClassFees, day_care: Number(e.target.value) })}
                      className="w-full px-2 py-1 border rounded text-xs font-semibold"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-sm"
                >
                  {isBn ? 'শ্রেণি যোগ করুন' : 'Add Class'}
                </button>
              </div>
            </form>
          </div>

          {/* Existing Classes List */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200">
              <h4 className="font-bold text-xs text-slate-800">
                {isBn ? 'বর্তমান সক্রিয় শ্রেণি ও শাখাসমূহ' : 'Existing Classes & Sections Directory'}
              </h4>
            </div>

            <div className="divide-y divide-slate-100">
              {classes.map((c) => {
                const classSections = sections.filter(s => s.classId === c.id);

                return (
                  <div key={c.id} className="p-4 hover:bg-slate-50 transition space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[10px] font-bold">
                          {c.order}
                        </span>
                        <span className="font-bold text-sm text-slate-900">{c.name}</span>
                        {c.nameEn && <span className="text-xs text-slate-400">({c.nameEn})</span>}
                      </div>

                      <div className="flex items-center space-x-1.5">
                        <button
                          onClick={() => setEditingClass(c)}
                          className="p-1 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                          title="সম্পাদনা"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteClass(c.id, c.name)}
                          className="p-1 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded"
                          title="মুছুন"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Class Fees */}
                    <div className="text-[11px] text-slate-500 flex flex-wrap gap-3">
                      <span>আবাসিক: <b>{formatBDT(c.fees?.residential || 3500, isBn)}</b></span>
                      <span>অনাবাসিক: <b>{formatBDT(c.fees?.non_residential || 1500, isBn)}</b></span>
                      <span>ডে-কেয়ার: <b>{formatBDT(c.fees?.day_care || 2200, isBn)}</b></span>
                    </div>

                    {/* Section Badges */}
                    <div className="flex items-center space-x-1.5 pt-1">
                      <span className="text-[11px] text-slate-400 font-medium">শাখা:</span>
                      {classSections.length === 0 ? (
                        <span className="text-[10px] text-slate-400 italic">কোনো শাখা নেই</span>
                      ) : (
                        classSections.map(s => (
                          <span key={s.id} className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold">
                            <span>{s.name}</span>
                            <button
                              type="button"
                              onClick={() => handleDeleteSection(s.id, s.name)}
                              className="text-slate-400 hover:text-red-600"
                            >
                              ×
                            </button>
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add Section to Class Card */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-800">
              {isBn ? 'শ্রেণিতে নতুন শাখা (Section) যুক্ত করুন' : 'Add Section to Class'}
            </h4>

            <form onSubmit={handleAddSection} className="flex flex-col sm:flex-row gap-3 text-xs">
              <select
                value={selectedClassForSection}
                onChange={(e) => setSelectedClassForSection(e.target.value)}
                className="px-3 py-2 border rounded-lg bg-white font-semibold flex-1"
              >
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>

              <input
                type="text"
                value={newSectionName}
                onChange={(e) => setNewSectionName(e.target.value)}
                placeholder={isBn ? 'শাখার নাম (যেমন: ক, খ, বা নূর, মাদানী)' : 'Section name...'}
                className="px-3 py-2 border rounded-lg flex-1"
                required
              />

              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold shadow-xs whitespace-nowrap"
              >
                {isBn ? '+ শাখা যুক্ত করুন' : '+ Add Section'}
              </button>
            </form>
          </div>

          {/* Edit Class Modal */}
          {editingClass && (
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between gap-2 border-b pb-3">
                  <h3 className="text-base font-bold text-slate-900">{isBn ? 'শ্রেণি সম্পাদনা' : 'Edit Class'}</h3>
                  <button onClick={() => setEditingClass(null)} className="text-slate-400">✕</button>
                </div>

                <form onSubmit={handleUpdateClass} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-semibold mb-1">{isBn ? 'শ্রেণির নাম' : 'Name'}</label>
                    <input
                      type="text"
                      value={editingClass.name}
                      onChange={(e) => setEditingClass({ ...editingClass, name: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg font-bold"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">{isBn ? 'ক্রম' : 'Order'}</label>
                    <input
                      type="number"
                      value={editingClass.order}
                      onChange={(e) => setEditingClass({ ...editingClass, order: Number(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>

                  <div className="p-3 bg-slate-50 rounded-lg space-y-2">
                    <span className="font-bold block text-slate-700">{isBn ? 'শ্রেণিভিত্তিক ডিফল্ট ফি (Method B):' : 'Fees:'}</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px]">আবাসিক</label>
                        <input
                          type="number"
                          value={editingClass.fees?.residential || 3500}
                          onChange={(e) => setEditingClass({
                            ...editingClass,
                            fees: { ...editingClass.fees, residential: Number(e.target.value) } as any
                          })}
                          className="w-full px-2 py-1 border rounded"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px]">অনাবাসিক</label>
                        <input
                          type="number"
                          value={editingClass.fees?.non_residential || 1500}
                          onChange={(e) => setEditingClass({
                            ...editingClass,
                            fees: { ...editingClass.fees, non_residential: Number(e.target.value) } as any
                          })}
                          className="w-full px-2 py-1 border rounded"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px]">ডে-কেয়ার</label>
                        <input
                          type="number"
                          value={editingClass.fees?.day_care || 2200}
                          onChange={(e) => setEditingClass({
                            ...editingClass,
                            fees: { ...editingClass.fees, day_care: Number(e.target.value) } as any
                          })}
                          className="w-full px-2 py-1 border rounded"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2 pt-2 border-t">
                    <button
                      type="button"
                      onClick={() => setEditingClass(null)}
                      className="px-4 py-2 border rounded-lg"
                    >
                      {isBn ? 'বাতিল' : 'Cancel'}
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold"
                    >
                      {isBn ? 'সংরক্ষণ' : 'Save'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Authority Signature & Seal Management */}
      {activeTab === 'signatory' && (
        <form onSubmit={handleSaveSignatory} className="space-y-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                  <PenTool className="w-4 h-4 text-blue-600" />
                  <span>{isBn ? 'মুহতামিম ও কর্তৃপক্ষের অফিসিয়াল স্বাক্ষর ও সিল' : 'Authority Signature & Seal Settings'}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isBn 
                    ? 'সমস্ত শিক্ষক বেতন ভাউচার, পে-স্লিপ, রসিদ এবং নোটিশ বোর্ডে এই স্বাক্ষর ডিফল্ট হিসেবে মুদ্রিত হবে।' 
                    : 'This official signature will appear by default on all payslips, vouchers, receipts, and notices.'}
                </p>
              </div>

              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                {isBn ? 'অফিসিয়াল অথরাইজড সিগনেচার' : 'Official Authorized Signature'}
              </span>
            </div>

            {/* 1. Signatory Name & Title */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isBn ? 'স্বাক্ষরকারীর নাম *' : 'Signatory Full Name *'}
                </label>
                <input
                  type="text"
                  value={signatoryName}
                  onChange={(e) => setSignatoryName(e.target.value)}
                  placeholder={isBn ? 'যেমন: মাওলানা তামিম নূর' : 'e.g. Maulana Tamim Nur'}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs font-medium text-slate-900"
                  required
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  {isBn ? 'স্বাক্ষর রেখার ঠিক নিচে এই ব্যক্তির নাম প্রদর্শিত হবে' : 'This name appears directly beneath the signature line'}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isBn ? 'পদবি (Designation / Title) *' : 'Designation / Title *'}
                </label>
                <input
                  type="text"
                  value={signatoryTitle}
                  onChange={(e) => setSignatoryTitle(e.target.value)}
                  placeholder={isBn ? 'যেমন: মুহতামিম / প্রধান হিসাবরক্ষক' : 'e.g. Muhtamim / Head Accountant'}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 text-xs font-medium text-slate-900"
                  required
                />
                {/* Presets */}
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {[
                    'মুহতামিম / প্রধান হিসাবরক্ষক',
                    'মুহতামিম ও পরিচালক',
                    'প্রধান শিক্ষক / মুহতামিম',
                    'প্রধান হিসাবরক্ষক'
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSignatoryTitle(preset)}
                      className={`px-2 py-0.5 rounded text-[10px] border transition ${
                        signatoryTitle === preset
                          ? 'bg-blue-50 text-blue-700 border-blue-300 font-bold'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 2. Signature Method Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                {isBn ? 'স্বাক্ষর প্রদানের মাধ্যম নির্বাচন করুন:' : 'Select Signature Input Method:'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setSignatureType('drawn')}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center space-y-1 transition ${
                    signatureType === 'drawn'
                      ? 'border-blue-600 bg-blue-50 text-blue-800 font-bold ring-2 ring-blue-200'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <PenTool className="w-5 h-5 text-blue-600" />
                  <span className="text-xs">{isBn ? 'ডিজিটাল অঙ্কন' : 'Draw Digital'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSignatureType('image')}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center space-y-1 transition ${
                    signatureType === 'image'
                      ? 'border-blue-600 bg-blue-50 text-blue-800 font-bold ring-2 ring-blue-200'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <Upload className="w-5 h-5 text-indigo-600" />
                  <span className="text-xs">{isBn ? 'ছবি আপলোড' : 'Upload Image'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSignatureType('text')}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center space-y-1 transition ${
                    signatureType === 'text'
                      ? 'border-blue-600 bg-blue-50 text-blue-800 font-bold ring-2 ring-blue-200'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <Type className="w-5 h-5 text-amber-600" />
                  <span className="text-xs">{isBn ? 'স্টাইলিশ ফন্ট' : 'Stylized Text'}</span>
                </button>
              </div>
            </div>

            {/* 3. Signature Input Pad / Uploader */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
              {signatureType === 'drawn' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-xs">
                      {isBn ? 'এখানে মাউস বা আঙুল দিয়ে মুহতামিম সাহেবের স্বাক্ষর অঙ্কন করুন:' : 'Draw signature on the canvas:'}
                    </span>
                    {signatureDataUrl && (
                      <button
                        type="button"
                        onClick={() => setSignatureDataUrl('')}
                        className="text-xs text-rose-600 hover:underline flex items-center space-x-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{isBn ? 'মুছে ফেলুন' : 'Clear'}</span>
                      </button>
                    )}
                  </div>
                  <div className="bg-white rounded-xl p-2 border border-slate-300">
                    <SignaturePad
                      language={language}
                      onSignatureChange={(url) => setSignatureDataUrl(url || '')}
                    />
                  </div>
                </div>
              )}

              {signatureType === 'image' && (
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <div className="w-full sm:w-1/2">
                      <label className="w-full py-4 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl bg-white flex flex-col items-center justify-center space-y-1 text-slate-600 hover:text-blue-600 cursor-pointer transition">
                        <Upload className="w-6 h-6 text-slate-400" />
                        <span className="font-bold text-xs">{isBn ? 'স্বাক্ষরের ছবি আপলোড করুন' : 'Choose Signature Image'}</span>
                        <span className="text-[10px] text-slate-400">PNG / JPG / WebP (Max 2MB)</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              setSignatureDataUrl(ev.target?.result as string);
                            };
                            reader.readAsDataURL(file);
                          }}
                        />
                      </label>
                    </div>

                    <div className="w-full sm:w-1/2 p-4 bg-white rounded-xl border border-slate-200 text-center flex flex-col items-center justify-center min-h-[90px]">
                      {signatureDataUrl ? (
                        <div className="space-y-2">
                          <img
                            src={signatureDataUrl}
                            alt="Uploaded Signature"
                            className="h-14 max-w-[200px] object-contain mx-auto"
                          />
                          <button
                            type="button"
                            onClick={() => setSignatureDataUrl('')}
                            className="text-[10px] text-rose-600 hover:underline flex items-center justify-center space-x-1 mx-auto"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>{isBn ? 'ছবি মুছুন' : 'Remove Image'}</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs italic">
                          {isBn ? 'কোনো ছবি আপলোড করা হয়নি' : 'No image uploaded yet'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {signatureType === 'text' && (
                <div className="space-y-2 text-center py-4 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] text-slate-400 block">{isBn ? 'কম্পিউটারাইজড কলিগ্রাফিক স্বাক্ষর স্টাইল' : 'Calligraphic Font Signature'}</span>
                  <div className="font-serif italic text-blue-950 text-xl font-bold border-b border-dotted border-blue-900 pb-1 inline-block px-4">
                    {signatoryName || 'Jamia Madinatoon Noor'}
                  </div>
                  <div className="text-[10px] text-emerald-700 font-mono font-medium flex items-center justify-center space-x-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isBn ? 'দাপ্তরিক অনুমোদিত ডিজিটাল স্বাক্ষর' : 'Officially Authorized Digital Signature'}</span>
                  </div>
                </div>
              )}
            </div>

            {/* 4. Madrasa Official Seal / Stamp */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="font-bold text-slate-800 text-xs block">
                  {isBn ? 'মাদরাসার অফিসিয়াল সিল / স্ট্যাম্প (ঐচ্ছিক)' : 'Official Madrasa Seal / Stamp (Optional)'}
                </span>
                <span className="text-[10px] text-slate-500">
                  {isBn ? 'স্বাক্ষরের পাশে মাদরাসার গোলাকার অফিসিয়াল সিল প্রদর্শনের জন্য' : 'Display madrasa circular stamp alongside signature'}
                </span>
              </div>

              <div className="flex items-center space-x-3">
                {sealUrl && (
                  <img
                    src={sealUrl}
                    alt="Seal"
                    className="w-12 h-12 object-contain rounded-full border border-slate-300 p-0.5 bg-white"
                  />
                )}

                <label className="px-3 py-1.5 bg-white border border-slate-300 hover:border-blue-500 rounded-lg text-slate-700 text-xs font-semibold cursor-pointer shadow-2xs transition">
                  {sealUrl ? (isBn ? 'সিল পরিবর্তন' : 'Change Seal') : (isBn ? 'সিল আপলোড' : 'Upload Seal')}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        setSealUrl(ev.target?.result as string);
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>

                {sealUrl && (
                  <button
                    type="button"
                    onClick={() => setSealUrl('')}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                    title="সিল মুছুন"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* 5. Live Document Preview Box */}
            <div className="border border-slate-300 rounded-2xl p-4 bg-gradient-to-b from-white to-slate-50/50 shadow-inner">
              <div className="flex items-center space-x-1.5 text-slate-500 font-bold text-[11px] mb-3">
                <Eye className="w-3.5 h-3.5 text-blue-600" />
                <span>{isBn ? 'লাইভ প্রিভিউ: সমস্ত নোটিশ, বেতন ভাউচার ও স্লিপে যেভাবে প্রদর্শিত হবে' : 'Live Preview: As shown on notices and payslips'}</span>
              </div>

              <div className="flex justify-end p-6 bg-white rounded-xl border border-slate-200">
                <div className="flex flex-col items-center justify-end text-center relative max-w-[220px]">
                  {sealUrl && (
                    <img
                      src={sealUrl}
                      alt="Seal"
                      className="absolute -top-3 -right-6 w-14 h-14 object-contain opacity-70 pointer-events-none"
                    />
                  )}

                  <div className="h-14 flex items-center justify-center">
                    {signatureType === 'text' || !signatureDataUrl ? (
                      <span className="font-serif italic text-blue-900 text-sm font-bold border-b border-dotted border-blue-900 pb-0.5">
                        {signatoryName || 'Jamia Madinatoon Noor'}
                      </span>
                    ) : (
                      <img
                        src={signatureDataUrl}
                        alt={signatoryName}
                        className="h-12 max-w-[160px] object-contain mx-auto"
                      />
                    )}
                  </div>

                  <div className="border-t border-slate-500 w-44 pt-1 text-[11px] font-bold text-slate-900">
                    {signatoryTitle || 'মুহতামিম / প্রধান হিসাবরক্ষক'}
                  </div>
                  <p className="text-[10px] text-slate-700 font-semibold">
                    {signatoryName}
                  </p>
                  <p className="text-[8px] text-slate-400">
                    {settings.institutionName}
                  </p>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="submit"
                disabled={savingSignatory}
                className="flex items-center space-x-1.5 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition disabled:opacity-50"
              >
                <FileCheck2 className="w-4 h-4" />
                <span>
                  {savingSignatory 
                    ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') 
                    : (isBn ? 'মুহতামিমের স্বাক্ষর নিশ্চিত ও সংরক্ষণ করুন' : 'Save Authority Signature')}
                </span>
              </button>
            </div>

          </div>
        </form>
      )}

      {/* TAB 5: Holidays & Calendar Management */}
      {activeTab === 'holidays' && (
        <div className="space-y-6">
          {/* Section 1: Weekly Holiday & Auto-Holiday Cutoff Settings */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                  <CalendarDays className="w-4 h-4 text-blue-600" />
                  <span>{isBn ? 'সাপ্তাহিক ছুটি ও কাট-অফ সময় সেটিংস' : 'Weekly Holiday & Cutoff Policy'}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isBn 
                    ? 'মাদরাসার সাপ্তাহিক ছুটির দিন নির্ধারণ করুন। এই দিনে কোনো শিক্ষকের অনুপস্থিতি বা অ্যাবসেন্ট গণনা করা হবে না।' 
                    : 'Set institutional weekly holiday. Attendance calculations will exclude this day from absences.'}
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveWeeklyHoliday} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {isBn ? 'সাপ্তাহিক ছুটির দিন নির্বাচন করুন' : 'Select Weekly Holiday'}
                  </label>
                  <select
                    value={selectedWeeklyHoliday}
                    onChange={(e) => setSelectedWeeklyHoliday(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 bg-slate-50 font-bold text-slate-800"
                  >
                    <option value="Friday">{isBn ? 'শুক্রবার (Friday) - ডিফল্ট' : 'Friday (Default)'}</option>
                    <option value="Thursday">{isBn ? 'বৃহস্পতিবার (Thursday)' : 'Thursday'}</option>
                    <option value="Saturday">{isBn ? 'শনিবার (Saturday)' : 'Saturday'}</option>
                    <option value="Sunday">{isBn ? 'রবিবার (Sunday)' : 'Sunday'}</option>
                    <option value="Monday">{isBn ? 'সোমবার (Monday)' : 'Monday'}</option>
                    <option value="Tuesday">{isBn ? 'মঙ্গলবার (Tuesday)' : 'Tuesday'}</option>
                    <option value="Wednesday">{isBn ? 'বুধবার (Wednesday)' : 'Wednesday'}</option>
                  </select>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {isBn 
                      ? 'প্রতি সপ্তাহে নির্বাচিত এই বারটি স্বয়ংক্রিয়ভাবে সাপ্তাহিক ছুটি হিসেবে বিবেচিত হবে।' 
                      : 'The selected day will automatically be treated as weekly holiday every week.'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    <span>{isBn ? 'অটো-হলিডে মূল্যায়ন কাট-অফ সময় (Cutoff Time)' : 'Auto Holiday Cutoff Time'}</span>
                  </label>
                  <input
                    type="time"
                    value={attendanceCutoffTime}
                    onChange={(e) => setAttendanceCutoffTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 bg-slate-50 font-bold font-mono text-slate-800"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    {isBn 
                      ? 'যদি এই সময়ের মধ্যে কোনো শিক্ষকই চেক-ইন না করেন, তবে দিনটি স্বয়ংক্রিয়ভাবে "অটো ছুটি" হিসেবে চিহ্নিত হবে।' 
                      : 'If zero teachers check in by this time, the day will be classified as Auto Holiday.'}
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingWeeklyHoliday}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-sm transition disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingWeeklyHoliday ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : (isBn ? 'সাপ্তাহিক ছুটি নিশ্চিত করুন' : 'Save Weekly Holiday')}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Section 2: Special Holiday Management */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-emerald-600" />
                  <span>{isBn ? 'বিশেষ ছুটি ব্যবস্থাপনা (Special Holidays)' : 'Special Holidays Management'}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isBn 
                    ? 'ঈদ, পরীক্ষা, সরকারি ছুটি বা মাদরাসার জরুরি বন্ধ ঘোষণা করুন। এসব দিনে কোনো শিক্ষক অনুপস্থিত থাকবেন না।' 
                    : 'Manage Eid, Exam, Government, and Emergency institutional holidays.'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleOpenAddHoliday}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-sm transition self-start sm:self-auto"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>{isBn ? 'নতুন বিশেষ ছুটি ঘোষণা' : 'Add Special Holiday'}</span>
              </button>
            </div>

            {loadingHolidays ? (
              <div className="py-8 text-center text-slate-400 text-xs">
                {isBn ? 'ছুটির তালিকা লোড হচ্ছে...' : 'Loading holidays...'}
              </div>
            ) : specialHolidays.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs border border-dashed rounded-xl p-4">
                {isBn ? 'এখনও কোনো বিশেষ ছুটি যুক্ত করা হয়নি।' : 'No special holidays configured yet.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">#</th>
                      <th className="py-2.5 px-3">{isBn ? 'ছুটির নাম' : 'Holiday Name'}</th>
                      <th className="py-2.5 px-3">{isBn ? 'সময়কাল' : 'Date Range'}</th>
                      <th className="py-2.5 px-3">{isBn ? 'কারণ' : 'Reason'}</th>
                      <th className="py-2.5 px-3">{isBn ? 'বিবরণ' : 'Description'}</th>
                      <th className="py-2.5 px-3 text-right">{isBn ? 'অ্যাকশন' : 'Action'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {specialHolidays.map((h, idx) => (
                      <tr key={h.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-2.5 px-3 text-slate-400">{idx + 1}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{h.name}</td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-slate-700">
                          {h.startDate} {isBn ? 'থেকে' : 'to'} {h.endDate}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold text-[10px] border border-blue-200">
                            {h.reason}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-500 max-w-xs truncate" title={h.description || ''}>
                          {h.description || '—'}
                        </td>
                        <td className="py-2.5 px-3 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleOpenEditHoliday(h)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                            title={isBn ? 'সম্পাদনা' : 'Edit'}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSpecialHoliday(h.id, h.name)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title={isBn ? 'মুছে ফেলুন' : 'Delete'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Section 3: Auto Holidays Log & Admin Review */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                  <History className="w-4 h-4 text-purple-600" />
                  <span>{isBn ? 'স্বয়ংক্রিয় ছুটির ইতিহাস ও অ্যাডমিন রিভিউ (Auto Holiday History)' : 'Auto Holiday History & Review'}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isBn 
                    ? 'কোনো কার্যদিবসে সব শিক্ষক অনুপস্থিত থাকলে তা অটো ছুটি হয়। ভুলবশত কোনো দিন অটো ছুটি হলে অ্যাডমিন তা সংশোধন করতে পারবেন।' 
                    : 'System auto-classified holiday log when 0 teachers submitted attendance. Admin can review and override.'}
                </p>
              </div>
            </div>

            {autoHolidays.length === 0 ? (
              <div className="py-6 text-center text-slate-400 text-xs border border-dashed rounded-xl p-4">
                {isBn ? 'এখনও কোনো অটো ছুটির ইতিহাস রেকর্ড নেই।' : 'No auto holidays recorded.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">#</th>
                      <th className="py-2.5 px-3">{isBn ? 'তারিখ' : 'Date'}</th>
                      <th className="py-2.5 px-3">{isBn ? 'কারণ' : 'Reason'}</th>
                      <th className="py-2.5 px-3">{isBn ? 'স্ট্যাটাস' : 'Status'}</th>
                      <th className="py-2.5 px-3">{isBn ? 'সংশোধনের বিবরণ' : 'Override Info'}</th>
                      <th className="py-2.5 px-3 text-right">{isBn ? 'অ্যাকশন' : 'Action'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {autoHolidays.map((a, idx) => (
                      <tr key={a.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-2.5 px-3 text-slate-400">{idx + 1}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{a.date}</td>
                        <td className="py-2.5 px-3 text-slate-600">{a.reason}</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            a.status === 'confirmed' 
                              ? 'bg-purple-100 text-purple-800 border border-purple-200' 
                              : 'bg-slate-100 text-slate-600 line-through'
                          }`}>
                            {a.status === 'confirmed' ? (isBn ? 'কার্যকর অটো ছুটি' : 'Confirmed Auto') : (isBn ? 'সংশোধিত / বাতিল' : 'Overridden')}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-[11px] text-slate-500">
                          {a.status === 'overridden' ? (
                            <span>
                              {a.overrideReason} ({a.overriddenByName || 'Admin'}, {new Date(a.overriddenAt || '').toLocaleDateString()})
                            </span>
                          ) : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          {a.status === 'confirmed' && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedAutoHolidayForOverride(a);
                                setOverrideReason('');
                              }}
                              className="px-2.5 py-1 text-[11px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg border border-amber-200 transition"
                            >
                              {isBn ? 'সংশোধন করুন' : 'Override'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: Public Website Settings & Content Control */}
      {activeTab === 'website' && (
        <PublicWebsiteSettingsSection />
      )}

      {/* MODAL: ADD / EDIT SPECIAL HOLIDAY */}
      {showHolidayModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-scaleUp">
            <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex items-center justify-between gap-3">
              <div className="flex items-center space-x-2 min-w-0">
                <CalendarDays className="w-5 h-5 text-emerald-200 shrink-0" />
                <h3 className="font-bold text-sm sm:text-base break-words">
                  {editingHoliday 
                    ? (isBn ? 'বিশেষ ছুটি সম্পাদনা' : 'Edit Special Holiday') 
                    : (isBn ? 'নতুন বিশেষ ছুটি ঘোষণা' : 'Add Special Holiday')}
                </h3>
              </div>
              <button 
                type="button"
                onClick={() => setShowHolidayModal(false)}
                className="text-white/80 hover:text-white text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSpecialHoliday} className="p-4 sm:p-6 space-y-4 text-xs">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isBn ? 'ছুটির নাম *' : 'Holiday Name *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isBn ? 'যেমন: ঈদুল ফিতরের ছুটি, পরীক্ষার ছুটি' : 'e.g., Eid-ul-Fitr Holiday'}
                  value={holidayForm.name}
                  onChange={(e) => setHolidayForm({ ...holidayForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-slate-50 font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'শুরুর তারিখ *' : 'Start Date *'}
                  </label>
                  <input
                    type="date"
                    required
                    value={holidayForm.startDate}
                    onChange={(e) => setHolidayForm({ ...holidayForm, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-slate-50 font-semibold font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBn ? 'শেষের তারিখ *' : 'End Date *'}
                  </label>
                  <input
                    type="date"
                    required
                    value={holidayForm.endDate}
                    onChange={(e) => setHolidayForm({ ...holidayForm, endDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-slate-50 font-semibold font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isBn ? 'ছুটির ধরণ / কারণ *' : 'Holiday Reason / Category *'}
                </label>
                <select
                  value={holidayForm.reason}
                  onChange={(e) => setHolidayForm({ ...holidayForm, reason: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-slate-50 font-semibold"
                >
                  <option value="ঈদ">{isBn ? 'ঈদ ও ধর্মীয় উৎসব' : 'Eid & Religious Festival'}</option>
                  <option value="পরীক্ষা">{isBn ? 'পরীক্ষার ছুটি' : 'Examination Holiday'}</option>
                  <option value="সরকারি ছুটি">{isBn ? 'সরকারি ছুটি' : 'Government Holiday'}</option>
                  <option value="রমজান">{isBn ? 'পবিত্র রমজানুল মোবারক' : 'Ramadan Holiday'}</option>
                  <option value="জরুরি বন্ধ">{isBn ? 'জরুরি মাদরাসা বন্ধ' : 'Emergency Madrasa Closure'}</option>
                  <option value="অন্যান্য">{isBn ? 'অন্যান্য প্রাতিষ্ঠানিক ছুটি' : 'Other Institutional Holiday'}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isBn ? 'অতিরিক্ত বিবরণ (ঐচ্ছিক)' : 'Additional Description (Optional)'}
                </label>
                <textarea
                  rows={2}
                  placeholder={isBn ? 'বিস্তারিত কোনো নির্দেশ বা বিবরণ লিখুন...' : 'Write additional description...'}
                  value={holidayForm.description}
                  onChange={(e) => setHolidayForm({ ...holidayForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-slate-50 font-semibold"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowHolidayModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition"
                >
                  {isBn ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={savingHoliday}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition disabled:opacity-50"
                >
                  {savingHoliday ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : (isBn ? 'সংরক্ষণ করুন' : 'Save Holiday')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: OVERRIDE AUTO HOLIDAY */}
      {selectedAutoHolidayForOverride && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-scaleUp">
            <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-600 to-orange-700 text-white flex items-center justify-between gap-3">
              <div className="flex items-center space-x-2 min-w-0">
                <AlertCircle className="w-5 h-5 text-amber-200 shrink-0" />
                <h3 className="font-bold text-sm sm:text-base break-words">
                  {isBn ? 'অটো ছুটি সংশোধন ও বাতিল' : 'Override Auto Holiday'}
                </h3>
              </div>
              <button 
                type="button"
                onClick={() => setSelectedAutoHolidayForOverride(null)}
                className="text-white/80 hover:text-white text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleOverrideAutoHoliday} className="p-4 sm:p-6 space-y-4 text-xs">
              <p className="text-slate-600 leading-relaxed">
                {isBn 
                  ? `আপনি কি ${selectedAutoHolidayForOverride.date} তারিখের অটো ছুটি সংশোধন করতে চান? সংশোধনের কারণ অবশ্যই উল্লেখ করতে হবে।` 
                  : `Are you sure you want to override the Auto Holiday on ${selectedAutoHolidayForOverride.date}? Please provide a reason.`}
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isBn ? 'সংশোধনের কারণ *' : 'Reason for Override *'}
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder={isBn ? 'যেমন: সেদিন মাদরাসা খোলা ছিল, বিশেষ পরিস্থিতিতে হাজিরা অফলাইনে নেওয়া হয়েছিল' : 'e.g. Madrasa was open, attendance taken offline'}
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 bg-slate-50 font-semibold"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedAutoHolidayForOverride(null)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition"
                >
                  {isBn ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submittingOverride}
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold transition disabled:opacity-50"
                >
                  {submittingOverride ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : (isBn ? 'সংশোধন নিশ্চিত করুন' : 'Confirm Override')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
