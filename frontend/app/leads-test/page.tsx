// app/leads-test/page.tsx - Client-side test component
'use client';

import { useEffect, useState } from 'react';
import { supabase, TABLE_NAME } from '@/lib/supabaseClient';

export default function LeadsTest() {
  const [rows, setRows] = useState<any[] | null>(null);
  const [err, setErr] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      console.log('🚀 Client: loading leads from supabase-js (anon)');
      console.log('📊 Table name:', TABLE_NAME);
      
      // Fetch ALL rows (no limit)
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .select('*');
      
      console.log('Client fetch result', { data, error });
      
      if (error) {
        console.error('❌ Client fetch error:', error);
        setErr(error);
      } else {
        console.log('✅ Client fetch success, rows:', data?.length || 0);
      }
      
      setRows(data);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="p-8">
        <h2 className="text-2xl font-bold mb-4">Leads Test - Loading...</h2>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-4">Leads Test (Client-Side)</h2>
      
      <div className="mb-4 p-4 bg-muted rounded-lg">
        <p className="font-semibold">Rows Count: {rows ? rows.length : 0}</p>
        <p className="text-sm text-muted-foreground">
          Check browser console for detailed logs
        </p>
      </div>

      {err && (
        <div className="mb-4 p-4 bg-destructive/10 border border-destructive rounded-lg">
          <h3 className="font-semibold text-destructive mb-2">Error:</h3>
          <pre className="text-sm overflow-auto">{JSON.stringify(err, null, 2)}</pre>
        </div>
      )}

      <div className="mb-4">
        <h3 className="font-semibold mb-2">First 10 Rows:</h3>
        <pre className="text-xs bg-muted p-4 rounded-lg overflow-auto max-h-96">
          {rows ? JSON.stringify(rows.slice(0, 10), null, 2) : 'null'}
        </pre>
      </div>

      <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
        <h3 className="font-semibold mb-2">Diagnostics:</h3>
        <ul className="text-sm space-y-1">
          <li>✅ If rows.length &gt; 0: Client-side fetch works!</li>
          <li>⚠️ If rows.length = 0: Check RLS policies or table data</li>
          <li>❌ If error: Check console for details</li>
        </ul>
      </div>
    </div>
  );
}

