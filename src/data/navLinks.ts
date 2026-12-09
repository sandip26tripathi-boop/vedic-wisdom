export interface NavSubLink {
  name: string;
  nameHi?: string;
  href: string;
  targetId: string;
  desc?: string;
  descHi?: string;
  badge?: { en: string; hi: string };
}

export interface NavLinkItem {
  name: string;
  nameHi?: string;
  href: string;
  targetId: string;
  desc?: string;
  descHi?: string;
  badge?: { en: string; hi: string };
  subLinks?: NavSubLink[];
}

export const navLinks: NavLinkItem[] = [
  {
    name: 'Home & Vastu Audit Tool',
    nameHi: 'होम और वास्तु ऑडिट टूल',
    href: '#vastu-audit',
    targetId: 'vastu-audit',
    desc: '2-Minute 16-Zone Compass, Floor Plan & 32-Pada Audit Tool',
    descHi: '2-मिनट 16-ज़ोन कंपास, फ्लोर प्लान एवं 32-पद वास्तु जांच',
    badge: { en: 'Audit Tool', hi: 'ऑडिट टूल' }
  },
  {
    name: 'Vedic Vastu Guidance',
    nameHi: 'वैदिक वास्तु मार्गदर्शन',
    href: '#vastu-guidance',
    targetId: 'vastu-guidance',
    desc: '16-Zone Panchtatva & 32-Pada Vastu Purusha Mandala Spatial Analysis',
    descHi: '16-ज़ोन पंचतत्व एवं 32-पद वास्तु पुरुष मंडल विश्लेषण',
    badge: { en: '16-Zone / 32-Pada', hi: '16-ज़ोन / 32-पद' }
  },
  {
    name: 'Vedic Vastu Shastra Courses',
    nameHi: 'वैदिक वास्तु शास्त्र पाठ्यक्रम',
    href: '#vastu-courses',
    targetId: 'vastu-courses',
    desc: 'Educational Curriculum on Classical 16-Zone & 32-Pada Vastu Shastra',
    descHi: 'शास्त्रीय 16-ज़ोन एवं 32-पद वास्तु शास्त्र शैक्षणिक पाठ्यक्रम',
    badge: { en: 'Curriculum', hi: 'पाठ्यक्रम' }
  },
  {
    name: 'User Manual',
    nameHi: 'उपयोग मार्गदर्शिका',
    href: '#user-manual',
    targetId: 'user-manual',
    desc: 'Step-by-Step Guide for Compass, Plot Geometry, 32-Pada & PDF Reports',
    descHi: 'कंपास, प्लॉट आकार, 32-पद और PDF रिपोर्ट की विस्तृत मार्गदर्शिका',
    badge: { en: 'Guide', hi: 'मार्गदर्शिका' }
  },
  {
    name: 'Privacy & Delete Data',
    nameHi: 'गोपनीयता एवं डेटा हटाएं',
    href: '#delete-data',
    targetId: 'delete-data',
    desc: 'Zero-Retention Control & One-Click Data Deletion',
    descHi: 'ज़ीरो-रिटेंशन सुरक्षा एवं एक-क्लिक डेटा विलोपन',
    badge: { en: 'Privacy', hi: 'गोपनीयता' }
  }
];
