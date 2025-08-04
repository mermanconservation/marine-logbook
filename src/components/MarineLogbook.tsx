import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, FileText, Heart, Download, Share2 } from 'lucide-react';
import { LogForm } from './LogForm';
import { LogList } from './LogList';
import { DonationPage } from './DonationPage';
import { useToast } from '@/hooks/use-toast';

export interface Species {
  id: string;
  commonName: string;
  scientificName: string;
  population: number;
  notes: string;
}

export interface LogEntry {
  id: string;
  date: string;
  location: string;
  coordinates?: { lat: number; lng: number };
  species: Species[];
  waterTemperature?: number;
  visibility?: number;
  depth?: number;
  weather: string;
  notes: string;
  createdAt: string;
}

export const MarineLogbook = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [activeTab, setActiveTab] = useState('logbook');
  const [isAddingLog, setIsAddingLog] = useState(false);
  const [editingLog, setEditingLog] = useState<LogEntry | null>(null);
  const { toast } = useToast();

  // Load logs from localStorage on mount
  useEffect(() => {
    const savedLogs = localStorage.getItem('marine-logs');
    if (savedLogs) {
      try {
        setLogs(JSON.parse(savedLogs));
      } catch (error) {
        console.error('Error loading logs:', error);
      }
    }
  }, []);

  // Save logs to localStorage whenever logs change
  useEffect(() => {
    localStorage.setItem('marine-logs', JSON.stringify(logs));
  }, [logs]);

  const addLog = (log: Omit<LogEntry, 'id' | 'createdAt'>) => {
    const newLog: LogEntry = {
      ...log,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setLogs([newLog, ...logs]);
    setIsAddingLog(false);
    toast({
      title: "Log Entry Added",
      description: `Successfully logged ${log.species.length} species at ${log.location}`,
    });
  };

  const updateLog = (updatedLog: LogEntry | Omit<LogEntry, 'id' | 'createdAt'>) => {
    if ('id' in updatedLog) {
      // Complete LogEntry object
      setLogs(logs.map(log => log.id === updatedLog.id ? updatedLog : log));
    } else {
      // Missing id, this shouldn't happen for updates but handle gracefully
      console.error('Attempted to update log without id');
      return;
    }
    setEditingLog(null);
    toast({
      title: "Log Entry Updated",
      description: "Your marine log has been successfully updated",
    });
  };

  const deleteLog = (logId: string) => {
    setLogs(logs.filter(log => log.id !== logId));
    toast({
      title: "Log Entry Deleted",
      description: "The log entry has been removed",
    });
  };

  const exportToCSV = () => {
    const headers = [
      'Entry ID', 'Date', 'Created At', 'Location', 'Latitude', 'Longitude', 
      'Species Count', 'Water Temperature (°C)', 'Visibility (m)', 'Depth (m)', 
      'Weather', 'General Notes', 'Species Common Names', 'Species Scientific Names', 
      'Species Populations', 'Species Notes', 'All Species Details'
    ];
    
    const csvData = logs.map(log => [
      log.id,
      log.date,
      new Date(log.createdAt).toLocaleString(),
      log.location,
      log.coordinates?.lat || '',
      log.coordinates?.lng || '',
      log.species.length,
      log.waterTemperature || '',
      log.visibility || '',
      log.depth || '',
      log.weather,
      log.notes,
      log.species.map(s => s.commonName).join('; '),
      log.species.map(s => s.scientificName).join('; '),
      log.species.map(s => s.population).join('; '),
      log.species.map(s => s.notes || '').join('; '),
      log.species.map(s => `${s.commonName} (${s.scientificName}): Population ${s.population}${s.notes ? ` - ${s.notes}` : ''}`).join(' | ')
    ]);

    const csvContent = [headers, ...csvData].map(row => 
      row.map(field => `"${field}"`).join(',')
    ).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `marine-logbook-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "CSV Export Complete",
      description: "Your marine logbook has been downloaded",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-wave">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-ocean bg-clip-text text-transparent mb-4 animate-wave">
            🌊 Marine Logbook Assistant
          </h1>
          <p className="text-muted-foreground text-lg">
            Track and document your marine life encounters
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8 bg-card shadow-marine">
            <TabsTrigger value="logbook" className="data-[state=active]:bg-ocean-light data-[state=active]:text-white">
              <FileText className="w-4 h-4 mr-2" />
              Logbook
            </TabsTrigger>
            <TabsTrigger value="donation" className="data-[state=active]:bg-coral data-[state=active]:text-white">
              <Heart className="w-4 h-4 mr-2" />
              Support Us
            </TabsTrigger>
            <TabsTrigger value="export" className="data-[state=active]:bg-seaweed data-[state=active]:text-white">
              <Download className="w-4 h-4 mr-2" />
              Export
            </TabsTrigger>
          </TabsList>

          <TabsContent value="logbook" className="space-y-6">
            {(isAddingLog || editingLog) ? (
              <LogForm
                log={editingLog}
                onSave={editingLog ? updateLog : addLog}
                onCancel={() => {
                  setIsAddingLog(false);
                  setEditingLog(null);
                }}
              />
            ) : (
              <>
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-semibold text-ocean-dark">Marine Log Entries</h2>
                    <p className="text-muted-foreground">Total entries: {logs.length}</p>
                  </div>
                  <Button 
                    onClick={() => setIsAddingLog(true)}
                    className="bg-ocean-light hover:bg-ocean-blue shadow-float"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    New Log Entry
                  </Button>
                </div>
                <LogList 
                  logs={logs} 
                  onEdit={setEditingLog}
                  onDelete={deleteLog}
                />
              </>
            )}
          </TabsContent>

          <TabsContent value="donation">
            <DonationPage />
          </TabsContent>

          <TabsContent value="export">
            <Card className="shadow-marine">
              <CardHeader>
                <CardTitle className="text-ocean-dark">Export Your Data</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  Download your marine logbook data for backup or analysis.
                </p>
                <Button 
                  onClick={exportToCSV}
                  className="bg-seaweed hover:bg-seaweed/80 text-white"
                  disabled={logs.length === 0}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download CSV ({logs.length} entries)
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};