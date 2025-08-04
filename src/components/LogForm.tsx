import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2, MapPin, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { SpeciesForm } from './SpeciesForm';
import { LogEntry, Species } from './MarineLogbook';

interface LogFormProps {
  log?: LogEntry | null;
  onSave: (log: LogEntry | Omit<LogEntry, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

export const LogForm: React.FC<LogFormProps> = ({ log, onSave, onCancel }) => {
  const [date, setDate] = useState(log?.date || new Date().toISOString().split('T')[0]);
  const [location, setLocation] = useState(log?.location || '');
  const [coordinates, setCoordinates] = useState(log?.coordinates || undefined);
  const [species, setSpecies] = useState<Species[]>(log?.species || []);
  const [waterTemperature, setWaterTemperature] = useState(log?.waterTemperature?.toString() || '');
  const [visibility, setVisibility] = useState(log?.visibility?.toString() || '');
  const [depth, setDepth] = useState(log?.depth?.toString() || '');
  const [weather, setWeather] = useState(log?.weather || '');
  const [notes, setNotes] = useState(log?.notes || '');
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const { toast } = useToast();

  const getCurrentLocation = () => {
    setIsGettingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCoordinates({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setIsGettingLocation(false);
          toast({
            title: "Location Retrieved",
            description: "GPS coordinates have been automatically added",
          });
        },
        (error) => {
          setIsGettingLocation(false);
          toast({
            title: "Location Error",
            description: "Unable to get current location. Please enter manually.",
            variant: "destructive",
          });
        }
      );
    } else {
      setIsGettingLocation(false);
      toast({
        title: "GPS Not Supported",
        description: "Your browser doesn't support GPS location",
        variant: "destructive",
      });
    }
  };

  const addSpecies = (newSpecies: Omit<Species, 'id'>) => {
    const speciesWithId: Species = {
      ...newSpecies,
      id: crypto.randomUUID(),
    };
    setSpecies([...species, speciesWithId]);
  };

  const updateSpecies = (id: string, updatedSpecies: Partial<Species>) => {
    setSpecies(species.map(s => s.id === id ? { ...s, ...updatedSpecies } : s));
  };

  const removeSpecies = (id: string) => {
    setSpecies(species.filter(s => s.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) {
      toast({
        title: "Location Required",
        description: "Please enter a location for this log entry",
        variant: "destructive",
      });
      return;
    }

    if (log) {
      // For editing, preserve the original log structure
      onSave({
        ...log,
        date,
        location: location.trim(),
        coordinates,
        species,
        waterTemperature: waterTemperature ? parseFloat(waterTemperature) : undefined,
        visibility: visibility ? parseFloat(visibility) : undefined,
        depth: depth ? parseFloat(depth) : undefined,
        weather: weather.trim(),
        notes: notes.trim(),
      });
    } else {
      // For new logs, omit id and createdAt
      onSave({
        date,
        location: location.trim(),
        coordinates,
        species,
        waterTemperature: waterTemperature ? parseFloat(waterTemperature) : undefined,
        visibility: visibility ? parseFloat(visibility) : undefined,
        depth: depth ? parseFloat(depth) : undefined,
        weather: weather.trim(),
        notes: notes.trim(),
      });
    }
  };

  return (
    <Card className="shadow-marine">
      <CardHeader>
        <CardTitle className="text-ocean-dark">
          {log ? 'Edit Log Entry' : 'New Marine Log Entry'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="date" className="text-ocean-dark">Date *</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="border-ocean-light focus:ring-ocean-light"
              />
            </div>
            <div>
              <Label htmlFor="location" className="text-ocean-dark">Location *</Label>
              <Input
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Red Sea, Egypt"
                required
                className="border-ocean-light focus:ring-ocean-light"
              />
            </div>
          </div>

          {/* GPS Coordinates */}
          <div>
            <Label className="text-ocean-dark">GPS Coordinates</Label>
            <div className="flex gap-2 mt-2">
              <Input
                placeholder="Latitude"
                value={coordinates?.lat || ''}
                onChange={(e) => setCoordinates(prev => ({
                  ...prev,
                  lat: parseFloat(e.target.value) || 0,
                  lng: prev?.lng || 0
                }))}
                type="number"
                step="any"
                className="border-ocean-light focus:ring-ocean-light"
              />
              <Input
                placeholder="Longitude"
                value={coordinates?.lng || ''}
                onChange={(e) => setCoordinates(prev => ({
                  lat: prev?.lat || 0,
                  lng: parseFloat(e.target.value) || 0
                }))}
                type="number"
                step="any"
                className="border-ocean-light focus:ring-ocean-light"
              />
              <Button
                type="button"
                onClick={getCurrentLocation}
                disabled={isGettingLocation}
                variant="outline"
                className="shrink-0 border-ocean-light hover:bg-ocean-light hover:text-white"
              >
                <MapPin className="w-4 h-4 mr-2" />
                {isGettingLocation ? 'Getting...' : 'I am here now'}
              </Button>
            </div>
          </div>

          {/* Environmental Data */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="waterTemp" className="text-ocean-dark">Water Temperature (°C)</Label>
              <Input
                id="waterTemp"
                type="number"
                step="0.1"
                value={waterTemperature}
                onChange={(e) => setWaterTemperature(e.target.value)}
                placeholder="24.5"
                className="border-ocean-light focus:ring-ocean-light"
              />
            </div>
            <div>
              <Label htmlFor="visibility" className="text-ocean-dark">Visibility (m)</Label>
              <Input
                id="visibility"
                type="number"
                step="0.1"
                value={visibility}
                onChange={(e) => setVisibility(e.target.value)}
                placeholder="15"
                className="border-ocean-light focus:ring-ocean-light"
              />
            </div>
            <div>
              <Label htmlFor="depth" className="text-ocean-dark">Depth (m)</Label>
              <Input
                id="depth"
                type="number"
                step="0.1"
                value={depth}
                onChange={(e) => setDepth(e.target.value)}
                placeholder="12"
                className="border-ocean-light focus:ring-ocean-light"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="weather" className="text-ocean-dark">Weather Conditions</Label>
            <Input
              id="weather"
              value={weather}
              onChange={(e) => setWeather(e.target.value)}
              placeholder="Sunny, calm seas"
              className="border-ocean-light focus:ring-ocean-light"
            />
          </div>

          {/* Species Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <Label className="text-ocean-dark text-lg">Species Observed</Label>
              <span className="text-sm text-muted-foreground">
                {species.length} species added
              </span>
            </div>
            
            <SpeciesForm onAddSpecies={addSpecies} />
            
            {species.length > 0 && (
              <div className="mt-4 space-y-3">
                <h4 className="font-medium text-ocean-dark">Added Species:</h4>
                {species.map((s) => (
                  <div key={s.id} className="flex items-center justify-between p-3 bg-wave-foam rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium text-ocean-dark">{s.commonName}</div>
                      <div className="text-sm text-muted-foreground italic">{s.scientificName}</div>
                      <div className="text-sm">Population: {s.population}</div>
                      {s.notes && <div className="text-sm text-muted-foreground">{s.notes}</div>}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeSpecies(s.id)}
                      className="text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="notes" className="text-ocean-dark">Additional Notes</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional observations or notes..."
              className="min-h-[100px] border-ocean-light focus:ring-ocean-light"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              className="flex-1 bg-ocean-light hover:bg-ocean-blue shadow-float"
            >
              {log ? 'Update Log Entry' : 'Save Log Entry'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="border-ocean-light hover:bg-ocean-light hover:text-white"
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};