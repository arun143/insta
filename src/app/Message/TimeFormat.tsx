export default function formatMessageTime(isoTimeStr?: string | null) {
  if (!isoTimeStr || typeof isoTimeStr !== 'string') {
    // Return empty or fallback string if input is missing/invalid
    return '';
  }

  // Remove microseconds (e.g. .000000)
  const cleanedTimeStr = isoTimeStr.replace(/\.\d{6}/, '');

  const inputDate = new Date(cleanedTimeStr);
  const now = new Date();

  if (isNaN(inputDate.getTime())) {
    return '';
  }

  const todayStr = now.toDateString();

  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);
  const yesterdayStr = yesterday.toDateString();

  const inputDateStr = inputDate.toDateString();

  if (inputDateStr === todayStr) {
    return inputDate.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }

  if (inputDateStr === yesterdayStr) {
    return 'Yesterday';
  }

  const day = String(inputDate.getDate()).padStart(2, '0');
  const month = String(inputDate.getMonth() + 1).padStart(2, '0');
  const year = String(inputDate.getFullYear()).slice(-2);

  return `${day}/${month}/${year}`;
}
