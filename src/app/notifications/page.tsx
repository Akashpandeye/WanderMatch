"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatDistanceToNow, isToday, isThisWeek } from "date-fns";
import { Bell, Check, Trash2 } from "lucide-react";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    fetchNotifications();

    const channel = supabase.channel('realtime:notifications')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, () => {
         fetchNotifications();
      }).subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [supabase]);

  const fetchNotifications = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
       .from('notifications')
       .select('*')
       .eq('user_id', user.id)
       .order('created_at', { ascending: false });

    if (data) setNotifications(data);
  };

  const markAllRead = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', user.id).eq('is_read', false);
    fetchNotifications();
  };

  const markReadAndGo = async (notif: any) => {
    if (!notif.is_read) {
       await supabase.from('notifications').update({ is_read: true }).eq('id', notif.id);
    }
  };

  const today = notifications.filter(n => isToday(new Date(n.created_at)));
  const thisWeek = notifications.filter(n => !isToday(new Date(n.created_at)) && isThisWeek(new Date(n.created_at)));
  const earlier = notifications.filter(n => !isToday(new Date(n.created_at)) && !isThisWeek(new Date(n.created_at)));

  const renderGroup = (title: string, items: any[]) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-8">
        <h3 className="text-sm font-bold text-on-surface-variant uppercase tracking-wider mb-4 px-4">{title}</h3>
        <div className="bg-surface-container-lowest border border-outline-variant/50 rounded-2xl overflow-hidden shadow-sm">
           {items.map((n, i) => (
              <Link 
                key={n.id} 
                href={n.link || "#"} 
                onClick={() => markReadAndGo(n)}
                className={`flex items-start gap-4 p-4 hover:bg-surface-container transition-colors ${i !== items.length - 1 ? 'border-b border-outline-variant' : ''} ${!n.is_read ? 'bg-primary/5' : ''}`}
              >
                 <div className="mt-1">
                   {n.type.includes('accepted') ? <Check className="text-emerald-500 w-5 h-5" /> : <Bell className="text-amber-500 w-5 h-5" />}
                 </div>
                 <div className="flex-1">
                   <h4 className={`text-sm ${!n.is_read ? 'font-bold' : 'font-medium'}`}>{n.title}</h4>
                   <p className="text-sm text-on-surface-variant mt-1 leading-snug">{n.body}</p>
                   <p className="text-[10px] text-on-surface-variant mt-2 font-medium uppercase">{formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}</p>
                 </div>
                 {!n.is_read && <div className="w-2.5 h-2.5 bg-primary rounded-full mt-2 shrink-0 shadow-sm shadow-primary/40" />}
              </Link>
           ))}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 md:py-12 bg-surface min-h-screen">
       <div className="flex justify-between items-center mb-8 px-2">
         <h1 className="text-3xl font-headline font-bold">Alerts</h1>
         {notifications.some(n => !n.is_read) && (
            <button onClick={markAllRead} className="text-xs font-bold text-primary hover:text-primary/80 transition-colors uppercase tracking-wider">
               Mark all as read
            </button>
         )}
       </div>

       {notifications.length === 0 ? (
          <div className="text-center py-24 bg-surface-container-lowest border border-outline-variant/30 rounded-3xl mt-4">
             <div className="w-16 h-16 bg-surface-container text-on-surface-variant rounded-full flex items-center justify-center mx-auto mb-4">
               <Bell className="w-8 h-8 opacity-50" />
             </div>
             <p className="font-bold text-lg mb-1">All caught up!</p>
             <p className="text-sm text-on-surface-variant">You have no new notifications right now.</p>
          </div>
       ) : (
          <div>
            {renderGroup("Today", today)}
            {renderGroup("This Week", thisWeek)}
            {renderGroup("Earlier", earlier)}
          </div>
       )}
    </div>
  )
}
