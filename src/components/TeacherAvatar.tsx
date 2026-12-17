import React from 'react';
import { AITeacherProfile } from '../types';

export const TeacherAvatar: React.FC<{
  teacher: AITeacherProfile;
  index: number;
  size?: 'sm' | 'md';
}> = ({ teacher, index, size = 'md' }) => {
  const sizeCls = size === 'sm' ? 'w-9 h-9 rounded-lg text-xs' : 'w-12 h-12 rounded-xl text-sm';

  if (teacher.id === 'zax-mentor') {
    return (
      <img
        src="/src/assets/images/teacher_mentor_emblem_1797532801475.jpg"
        alt={teacher.name}
        referrerPolicy="no-referrer"
        className={`${sizeCls} object-cover border border-white/15 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${sizeCls} flex items-center justify-center font-mono font-bold text-white border border-white/15 shrink-0`}
      style={{ backgroundColor: '#101019', boxShadow: `inset 0 0 0 1px ${teacher.accentColor}50` }}
      aria-hidden="true"
    >
      Z{String(index + 1).padStart(2, '0')}
    </div>
  );
};
