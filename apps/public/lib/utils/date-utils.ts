export interface ArabicDate {
  year: number;
  month: string;
  day: string;
  date: number;
}

export function formatArabicDate(currentDate: Date): ArabicDate {
  const months = [
    'يناير',
    'فبراير',
    'مارس',
    'أبريل',
    'مايو',
    'يونيو',
    'يوليو',
    'أغسطس',
    'سبتمبر',
    'أكتوبر',
    'نوفمبر',
    'ديسمبر',
  ];

  const days = [
    'الأحد',
    'الإثنين',
    'الثلاثاء',
    'الأربعاء',
    'الخميس',
    'الجمعة',
    'السبت',
  ];

  return {
    year: currentDate.getFullYear(),
    month: months[currentDate.getMonth()] || 'يناير',
    day: days[currentDate.getDay()] || 'الأحد',
    date: currentDate.getDate(),
  };
}
