import { useRef, useState } from 'react';
import { Box, Flex, Text } from '@chakra-ui/react';
import { toast } from 'sonner';
import { componentMetadata } from '../../constants/Information';
import { mergeSavedComponents, parseFavoritesFile, serializeFavorites } from '../../utils/favorites';
import FavoritesSync from './FavoritesSync';
import './FavoritesTools.css';

const MAX_IMPORT_BYTES = 256 * 1024;

const FavoritesTools = ({ savedKeys, onChange }) => {
  const inputRef = useRef(null);
  const [importing, setImporting] = useState(false);

  const exportFavorites = () => {
    const blob = new Blob([serializeFavorites(savedKeys)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kinora-favorites.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success('Favorites exported');
  };

  const importFavorites = async event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      toast.error('That file is too large. Choose a Kinora favorites JSON file.');
      return;
    }

    setImporting(true);
    try {
      const parsed = parseFavoritesFile(await file.text());
      const known = parsed.components.filter(key => componentMetadata[key]);
      if (!known.length) {
        toast.error('No saved Kinora components were found in that file.');
        return;
      }
      const next = mergeSavedComponents(known);
      onChange(next);
      const skipped = parsed.skipped + (parsed.components.length - known.length);
      toast.success(`Imported ${known.length} ${known.length === 1 ? 'component' : 'components'}`, {
        description: skipped ? `${skipped} ${skipped === 1 ? 'entry was' : 'entries were'} skipped.` : undefined
      });
    } catch (error) {
      toast.error(error.message || 'Could not read that file.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <Box className="favorites-tools">
      <Flex className="favorites-tools-head" justify="space-between" align="center" gap="12px" wrap="wrap">
        <Box>
          <Text className="favorites-tools-title">Your saved components</Text>
          <Text className="favorites-tools-subtitle">
            Stored in this browser unless you turn on sync. Export a backup or move them to another device.
          </Text>
        </Box>
        <Flex className="favorites-tools-actions" gap="8px" wrap="wrap">
          <button type="button" onClick={exportFavorites} disabled={!savedKeys.length}>
            Export JSON
          </button>
          <button type="button" onClick={() => inputRef.current?.click()} disabled={importing}>
            {importing ? 'Importing…' : 'Import JSON'}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={importFavorites}
            tabIndex={-1}
          />
        </Flex>
      </Flex>
      <FavoritesSync savedKeys={savedKeys} onChange={onChange} />
    </Box>
  );
};

export default FavoritesTools;
