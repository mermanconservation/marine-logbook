import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Search, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Species } from './MarineLogbook';

interface SpeciesFormProps {
  onAddSpecies: (species: Omit<Species, 'id'>) => void;
}

export const SpeciesForm: React.FC<SpeciesFormProps> = ({ onAddSpecies }) => {
  const [commonName, setCommonName] = useState('');
  const [scientificName, setScientificName] = useState('');
  const [population, setPopulation] = useState('1');
  const [notes, setNotes] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const { toast } = useToast();

  const searchSpeciesInfo = async (searchTerm: string, isCommonName: boolean) => {
    if (!searchTerm.trim()) return;
    
    setIsSearching(true);
    try {
      // Search iNaturalist API for species information
      const response = await fetch(
        `https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(searchTerm)}&rank=species,genus,family&per_page=5`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch from iNaturalist API');
      }
      
      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        const firstResult = data.results[0];
        const scientificName = firstResult.name || '';
        const commonName = firstResult.preferred_common_name || 
                          (firstResult.english_common_name) || 
                          (firstResult.common_name?.name) || 
                          firstResult.name || '';
        
        if (isCommonName) {
          setScientificName(scientificName);
          setCommonName(commonName);
        } else {
          setCommonName(commonName);
          setScientificName(scientificName);
        }
        
        toast({
          title: "Species Info Found",
          description: `Auto-filled from iNaturalist database`,
        });
      } else {
        toast({
          title: "Species Not Found",
          description: "No matching species found in iNaturalist database. Please check spelling or try a different name.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Search Error",
        description: "Unable to connect to iNaturalist API. Please check your internet connection.",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddSpecies = () => {
    if (!commonName.trim() && !scientificName.trim()) {
      toast({
        title: "Missing Information",
        description: "Please provide at least a common name or scientific name",
        variant: "destructive",
      });
      return;
    }

    onAddSpecies({
      commonName: commonName.trim(),
      scientificName: scientificName.trim(),
      population: parseInt(population) || 1,
      notes: notes.trim(),
    });

    // Reset form
    setCommonName('');
    setScientificName('');
    setPopulation('1');
    setNotes('');

    toast({
      title: "Species Added",
      description: `${commonName} has been added to your log`,
    });
  };

  return (
    <Card className="border-ocean-light">
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="commonName" className="text-ocean-dark">Common Name</Label>
              <div className="flex gap-2">
                <Input
                  id="commonName"
                  value={commonName}
                  onChange={(e) => setCommonName(e.target.value)}
                  placeholder="e.g., Common Stingray"
                  required
                  className="border-ocean-light focus:ring-ocean-light"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => searchSpeciesInfo(commonName, true)}
                  disabled={isSearching || !commonName.trim()}
                  className="shrink-0 border-ocean-light hover:bg-ocean-light hover:text-white"
                >
                  {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                </Button>
              </div>
            </div>
            <div>
              <Label htmlFor="scientificName" className="text-ocean-dark">Scientific Name</Label>
              <div className="flex gap-2">
                <Input
                  id="scientificName"
                  value={scientificName}
                  onChange={(e) => setScientificName(e.target.value)}
                  placeholder="e.g., Dasyatis pastinaca"
                  required
                  className="border-ocean-light focus:ring-ocean-light italic"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => searchSpeciesInfo(scientificName, false)}
                  disabled={isSearching || !scientificName.trim()}
                  className="shrink-0 border-ocean-light hover:bg-ocean-light hover:text-white"
                >
                  {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="population" className="text-ocean-dark">Population Count</Label>
            <Input
              id="population"
              type="number"
              min="1"
              value={population}
              onChange={(e) => setPopulation(e.target.value)}
              className="border-ocean-light focus:ring-ocean-light"
            />
          </div>

          <div>
            <Label htmlFor="speciesNotes" className="text-ocean-dark">Notes</Label>
            <Textarea
              id="speciesNotes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Behavior, size, condition, etc."
              className="border-ocean-light focus:ring-ocean-light"
              rows={2}
            />
          </div>

          <Button
            type="button"
            onClick={handleAddSpecies}
            className="w-full bg-ocean-light hover:bg-ocean-blue"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Species to Log
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};