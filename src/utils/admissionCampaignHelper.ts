import { InstitutionSettings, PublicWebsiteSettings } from '../types';

export interface ResolvedAdmissionCampaign {
  isActive: boolean;
  showAnnouncementBar: boolean;
  showHomepageBanner: boolean;
  showMobileStickyButton: boolean;
  announcementBarText: string;
  bannerMainHeading: string;
  bannerHighlightedHeading: string;
  bannerSupportingText: string;
  academicSession: string;
  startDate: string;
  endDate: string;
  eligibilityInfo: string;
  departmentAdmissionInfo: string;
  residentialInfo: string;
  feeStructureInfo: string;
  pdfNoticeTitle: string;
  pdfNoticeUrl: string;
  applicationUrl: string;
}

export function resolveAdmissionCampaign(settings?: InstitutionSettings): ResolvedAdmissionCampaign {
  const web: PublicWebsiteSettings = settings?.websiteSettings || {};
  const camp = web.admissionCampaign || {};

  const enabled = camp.enabled !== false;
  const today = new Date().toISOString().slice(0, 10);
  const afterStart = !camp.startDate || today >= camp.startDate;
  const beforeEnd = !camp.endDate || today <= camp.endDate;
  const isActive = enabled && afterStart && beforeEnd;

  return {
    isActive,
    showAnnouncementBar: isActive && camp.showAnnouncementBar !== false,
    showHomepageBanner: isActive && camp.showHomepageBanner !== false,
    showMobileStickyButton: isActive && camp.showMobileStickyButton !== false,
    announcementBarText:
      camp.announcementBarText?.trim() || '📢 ভর্তি বিজ্ঞপ্তি: সকল বিভাগে সীমিত আসনে ভর্তি চলছে।',
    bannerMainHeading: camp.bannerMainHeading?.trim() || 'ভর্তি চলছে!',
    bannerHighlightedHeading:
      camp.bannerHighlightedHeading?.trim() || 'সকল বিভাগে সীমিত আসনে ভর্তি',
    bannerSupportingText:
      camp.bannerSupportingText?.trim() ||
      'ইসলামী আদর্শ, নৈতিক শিক্ষা ও মানসম্মত পাঠদানের সমন্বয়ে আপনার সন্তানের সুন্দর ভবিষ্যৎ গড়তে আমাদের সঙ্গে যুক্ত হোন।',
    academicSession: camp.academicSession?.trim() || '',
    startDate: camp.startDate?.trim() || '',
    endDate: camp.endDate?.trim() || '',
    eligibilityInfo: camp.eligibilityInfo?.trim() || '',
    departmentAdmissionInfo: camp.departmentAdmissionInfo?.trim() || '',
    residentialInfo: camp.residentialInfo?.trim() || '',
    feeStructureInfo: camp.feeStructureInfo?.trim() || '',
    pdfNoticeTitle: camp.pdfNoticeTitle?.trim() || '',
    pdfNoticeUrl: camp.pdfNoticeUrl?.trim() || '',
    applicationUrl: camp.applicationUrl?.trim() || '',
  };
}
