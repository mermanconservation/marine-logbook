import React, { useState, useEffect } from 'react';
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
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  // Hide suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setShowSuggestions(false);
    };

    if (showSuggestions) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showSuggestions]);

  const fetchSuggestions = async (searchTerm: string) => {
    if (!searchTerm.trim() || searchTerm.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    
    try {
      const response = await fetch(
        `https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(searchTerm)}&rank=species,genus,family&per_page=8`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch from iNaturalist API');
      }
      
      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        setSuggestions(data.results);
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleInputChange = (value: string, isCommonName: boolean) => {
    if (isCommonName) {
      setCommonName(value);
    } else {
      setScientificName(value);
    }

    // Clear previous timeout
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    // Set new timeout for suggestion search
    const timeout = setTimeout(() => {
      fetchSuggestions(value);
    }, 300); // 300ms delay
    
    setSearchTimeout(timeout);
  };

  const selectSuggestion = (suggestion: any) => {
    const commonNameValue = suggestion.preferred_common_name || 
                           suggestion.english_common_name || 
                           (suggestion.common_name?.name) || 
                           suggestion.name || '';
    const scientificNameValue = suggestion.name || '';

    setCommonName(commonNameValue);
    setScientificName(scientificNameValue);
    setSuggestions([]);
    setShowSuggestions(false);
    
    toast({
      title: "Species Selected",
      description: `Selected ${commonNameValue} from suggestions`,
    });
  };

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
            <div className="relative">
              <Label htmlFor="commonName" className="text-ocean-dark">Common Name</Label>
              <div className="flex gap-2">
                <Input
                  id="commonName"
                  value={commonName}
                  onChange={(e) => handleInputChange(e.target.value, true)}
                  placeholder="e.g., Common Stingray"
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
              
              {/* Suggestions dropdown for common name */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-background border border-ocean-light rounded-md shadow-lg max-h-48 overflow-y-auto">
                  {suggestions.map((suggestion, index) => (
                    <div
                      key={suggestion.id || index}
                      className="p-3 hover:bg-wave-foam cursor-pointer border-b border-ocean-light/30 last:border-b-0"
                      onClick={() => selectSuggestion(suggestion)}
                    >
                      <div className="font-medium text-ocean-dark">
                        {suggestion.preferred_common_name || suggestion.english_common_name || suggestion.common_name?.name || suggestion.name}
                      </div>
                      <div className="text-sm text-muted-foreground italic">{suggestion.name}</div>
                      {suggestion.iconic_taxon_name && (
                        <div className="text-xs text-muted-foreground">{suggestion.iconic_taxon_name}</div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <Label htmlFor="scientificName" className="text-ocean-dark">Scientific Name</Label>
              <div className="flex gap-2">
                <Input
                  id="scientificName"
                  value={scientificName}
                  onChange={(e) => handleInputChange(e.target.value, false)}
                  placeholder="e.g., Dasyatis pastinaca"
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