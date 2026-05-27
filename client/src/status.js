export const statusOptions = [
  { value: 'playing', label: 'Jogando', tone: 'bg-[#d9f6ef] text-[#115e59]' },
  { value: 'done', label: 'Zerado', tone: 'bg-[#dceeff] text-[#1f5f9f]' },
  { value: 'dropped', label: 'Abandonado', tone: 'bg-[#ffe2df] text-[#b9342d]' },
  { value: 'wishlist', label: 'Desejos', tone: 'bg-[#fff0bd] text-[#7a5200]' }
];

export function statusLabel(status) {
  return statusOptions.find((option) => option.value === status)?.label || status;
}

export function statusTone(status) {
  return statusOptions.find((option) => option.value === status)?.tone || 'bg-[#ede5d6] text-[#17211f]';
}
