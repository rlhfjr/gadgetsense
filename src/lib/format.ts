// Tanggal di data disimpan sebagai `YYYY-MM-DD` (diparse sebagai UTC),
// jadi format juga di UTC agar tanggal tidak bergeser di zona waktu server/pembaca.
const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatDate(isoDate: string): string {
  if (!isoDate) {
    return '-';
  }

  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate || '-';
  }

  return dateFormatter.format(date);
}
