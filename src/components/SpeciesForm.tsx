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
      // Try local database first
      const commonSpecies: { [key: string]: { scientific: string; common: string } } = {
        'common stingray': { scientific: 'Dasyatis pastinaca', common: 'Common Stingray' },
        'blue tang': { scientific: 'Paracanthurus hepatus', common: 'Blue Tang' },
        'clownfish': { scientific: 'Amphiprioninae', common: 'Clownfish' },
        'sea turtle': { scientific: 'Chelonioidea', common: 'Sea Turtle' },
        'green sea turtle': { scientific: 'Chelonia mydas', common: 'Green Sea Turtle' },
        'loggerhead sea turtle': { scientific: 'Caretta caretta', common: 'Loggerhead Sea Turtle' },
        'octopus': { scientific: 'Octopoda', common: 'Octopus' },
        'common octopus': { scientific: 'Octopus vulgaris', common: 'Common Octopus' },
        'dolphin': { scientific: 'Delphinidae', common: 'Dolphin' },
        'bottlenose dolphin': { scientific: 'Tursiops truncatus', common: 'Bottlenose Dolphin' },
        'great white shark': { scientific: 'Carcharodon carcharias', common: 'Great White Shark' },
        'reef shark': { scientific: 'Carcharhinidae', common: 'Reef Shark' },
        'manta ray': { scientific: 'Mobula birostris', common: 'Giant Manta Ray' },
        'whale shark': { scientific: 'Rhincodon typus', common: 'Whale Shark' },
        'grouper': { scientific: 'Epinephelidae', common: 'Grouper' },
        'moray eel': { scientific: 'Muraenidae', common: 'Moray Eel' },
        'angelfish': { scientific: 'Pomacanthidae', common: 'Angelfish' },
        'parrotfish': { scientific: 'Scaridae', common: 'Parrotfish' },
        'barracuda': { scientific: 'Sphyraena', common: 'Barracuda' },
        'sea anemone': { scientific: 'Actiniaria', common: 'Sea Anemone' },
        'coral': { scientific: 'Anthozoa', common: 'Coral' },
        'jellyfish': { scientific: 'Cnidaria', common: 'Jellyfish' },
        'starfish': { scientific: 'Asteroidea', common: 'Starfish' },
        'sea urchin': { scientific: 'Echinoidea', common: 'Sea Urchin' },
        'crab': { scientific: 'Brachyura', common: 'Crab' },
        'lobster': { scientific: 'Nephropidae', common: 'Lobster' },
        'seahorse': { scientific: 'Hippocampus', common: 'Seahorse' },
        'pufferfish': { scientific: 'Tetraodontidae', common: 'Pufferfish' },
        'triggerfish': { scientific: 'Balistidae', common: 'Triggerfish' },
        'wrasse': { scientific: 'Labridae', common: 'Wrasse' },
        // Add reverse mappings for scientific names
        'dasyatis pastinaca': { scientific: 'Dasyatis pastinaca', common: 'Common Stingray' },
        'paracanthurus hepatus': { scientific: 'Paracanthurus hepatus', common: 'Blue Tang' },
        'amphiprioninae': { scientific: 'Amphiprioninae', common: 'Clownfish' },
        'chelonioidea': { scientific: 'Chelonioidea', common: 'Sea Turtle' },
        'chelonia mydas': { scientific: 'Chelonia mydas', common: 'Green Sea Turtle' },
        'caretta caretta': { scientific: 'Caretta caretta', common: 'Loggerhead Sea Turtle' },
        'octopus vulgaris': { scientific: 'Octopus vulgaris', common: 'Common Octopus' },
        'tursiops truncatus': { scientific: 'Tursiops truncatus', common: 'Bottlenose Dolphin' },
        'carcharodon carcharias': { scientific: 'Carcharodon carcharias', common: 'Great White Shark' },
        'mobula birostris': { scientific: 'Mobula birostris', common: 'Giant Manta Ray' },
        'rhincodon typus': { scientific: 'Rhincodon typus', common: 'Whale Shark' },
      };

      const found = commonSpecies[searchTerm.toLowerCase()];
      if (found) {
        if (isCommonName) {
          setScientificName(found.scientific);
          setCommonName(found.common);
        } else {
          setCommonName(found.common);
          setScientificName(found.scientific);
        }
        toast({
          title: "Species Info Found",
          description: `Auto-filled ${isCommonName ? 'scientific' : 'common'} name`,
        });
      } else {
        // If not found in local database, suggest manual entry
        toast({
          title: "Species Not Found",
          description: "Species not in our database. Please enter manually or try a more common name.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Search Error",
        description: "Unable to search for species information",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddSpecies = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commonName.trim() || !scientificName.trim()) {
      toast({
        title: "Missing Information",
        description: "Please provide both common and scientific names",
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
        <form onSubmit={handleAddSpecies} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="commonName" className="text-ocean-dark">Common Name *</Label>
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
              <Label htmlFor="scientificName" className="text-ocean-dark">Scientific Name *</Label>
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
            type="submit"
            className="w-full bg-ocean-light hover:bg-ocean-blue"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Species to Log
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};