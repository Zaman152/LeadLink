'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Webhook, Copy, Check } from 'lucide-react';
import { useState } from 'react';

export default function SettingsPage() {
  const [copied, setCopied] = useState<string | null>(null);
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

  const webhooks = [
    {
      name: 'LinkedIn Outreach',
      endpoint: '/webhook/linkedin-outreach',
      description: 'Receives connection request data from LinkedIn Outreach agent',
    },
    {
      name: 'LinkedIn Message Sender',
      endpoint: '/webhook/linkedin-message-sender',
      description: 'Receives follow-up message data from Message Sender agent',
    },
    {
      name: 'LinkedIn Inbox Scraper',
      endpoint: '/webhook/linkedin-inbox-scraper',
      description: 'Receives reply data from Inbox Scraper agent',
    },
    {
      name: 'LinkedIn Search Export',
      endpoint: '/webhook/linkedin-search-export',
      description: 'Receives lead lists from Search Export agent',
    },
  ];

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-2">Configure your LeadLink integration</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Webhook Endpoints</CardTitle>
          <CardDescription>
            Configure these webhook URLs in your PhantomBuster agents
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {webhooks.map((webhook) => {
            const fullUrl = `${baseUrl}${webhook.endpoint}`;
            const isCopied = copied === webhook.endpoint;
            return (
              <div key={webhook.endpoint} className="space-y-2 p-4 border rounded-lg">
                <div className="flex items-center gap-2">
                  <Webhook className="h-5 w-5 text-muted-foreground" />
                  <h3 className="font-medium">{webhook.name}</h3>
                </div>
                <p className="text-sm text-muted-foreground">{webhook.description}</p>
                <div className="flex items-center gap-2">
                  <Input value={fullUrl} readOnly className="font-mono text-sm" />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(fullUrl, webhook.endpoint)}
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-2" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>API Configuration</CardTitle>
          <CardDescription>Backend API settings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>API Base URL</Label>
            <Input value={baseUrl} readOnly className="font-mono" />
            <p className="text-sm text-muted-foreground">
              This is the base URL for all API requests. Update NEXT_PUBLIC_API_URL environment variable to change it.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

