import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../services/api';

export default function ManualRedirect() {
  const { messageId, sourceId } = useParams();
  const [status, setStatus] = useState('Opening PDF…');
  useEffect(() => {
    let active = true;
    if (!localStorage.getItem('access_token')) {
      window.location.replace('/login?next=' + encodeURIComponent(window.location.pathname));
      return;
    }
    api.request(`/messages/${encodeURIComponent(messageId)}/sources/${encodeURIComponent(sourceId)}/link`)
      .then(({ url }) => { if (active) window.location.replace(url); })
      .catch(error => { if (active) setStatus(error.message); });
    return () => { active = false; };
  }, [messageId, sourceId]);
  return <main className="p-6" role="status">{status}</main>;
}
