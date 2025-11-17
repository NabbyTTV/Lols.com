'use client';

import { User } from '@/types';

interface MemberListProps {
  members: User[];
}

export default function MemberList({ members }: MemberListProps) {
  const onlineMembers = members.filter(m => m.status === 'online');
  const offlineMembers = members.filter(m => m.status === 'offline');

  const StatusIndicator = ({ status }: { status: User['status'] }) => {
    const colors = {
      online: 'bg-discord-green',
      idle: 'bg-yellow-500',
      dnd: 'bg-red-500',
      offline: 'bg-gray-500',
    };

    return (
      <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-discord-gray ${colors[status]}`} />
    );
  };

  const MemberItem = ({ member }: { member: User }) => (
    <div className="flex items-center gap-2 px-2 py-1 rounded hover:bg-discord-lightgray/30 cursor-pointer">
      <div className="relative">
        <div className="w-8 h-8 rounded-full bg-discord-blurple flex items-center justify-center text-white font-semibold text-sm">
          {member.username[0].toUpperCase()}
        </div>
        <StatusIndicator status={member.status} />
      </div>
      <span className="text-sm text-discord-text">{member.username}</span>
    </div>
  );

  return (
    <div className="w-60 bg-discord-gray overflow-y-auto p-2">
      {onlineMembers.length > 0 && (
        <div className="mb-4">
          <h4 className="text-xs font-semibold text-discord-muted uppercase px-2 mb-2">
            Online — {onlineMembers.length}
          </h4>
          {onlineMembers.map((member) => (
            <MemberItem key={member.id} member={member} />
          ))}
        </div>
      )}

      {offlineMembers.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-discord-muted uppercase px-2 mb-2">
            Offline — {offlineMembers.length}
          </h4>
          {offlineMembers.map((member) => (
            <MemberItem key={member.id} member={member} />
          ))}
        </div>
      )}
    </div>
  );
}
