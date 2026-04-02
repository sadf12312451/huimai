import { useState } from 'react';
import { mockElderly } from '@/data/mock';
import { ElderlyCard } from '@/mobile/components/ElderlyCard';
import { MobileElderlyDetail } from '@/mobile/pages/MobileElderlyDetail';

export function MobileElderly() {
  const [search, setSearch] = useState('');
  const [selectedElderlyId, setSelectedElderlyId] = useState<string | null>(null);

  if (selectedElderlyId) {
    return (
      <MobileElderlyDetail
        elderlyId={selectedElderlyId}
        onBack={() => setSelectedElderlyId(null)}
      />
    );
  }

  const filtered = mockElderly.filter(
    (e) =>
      e.name.includes(search) || e.roomNumber.includes(search)
  );

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 pb-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜索姓名或房间号"
          className="w-full bg-slate-800 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:ring-1 focus:ring-cyan-500"
        />
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div className="flex flex-col gap-[var(--m-card-gap)]">
          {filtered.map((elderly) => (
            <ElderlyCard
              key={elderly.id}
              elderly={elderly}
              onClick={setSelectedElderlyId}
            />
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-slate-500 py-8">没有找到匹配的老人</p>
          )}
        </div>
      </div>
    </div>
  );
}
