import { useMemo, useState } from 'react';
import { Box, Flex, Text } from '@chakra-ui/react';
import { toast } from 'sonner';
import { kitDependencies } from '../../constants/kitDependencies';
import { buildKit, KIT_VARIANTS, VARIANT_LABELS } from '../../utils/kit';
import { copyText } from '../../utils/aiExport';
import './KitBuilder.css';

const KitBuilder = ({ componentKeys }) => {
  const [variant, setVariant] = useState('TS-TW');
  const componentNames = useMemo(
    () => componentKeys.map(key => key.split('/').at(-1)).sort((a, b) => a.localeCompare(b)),
    [componentKeys]
  );
  const kit = useMemo(() => buildKit(componentNames, variant, kitDependencies), [componentNames, variant]);

  if (!componentNames.length) return null;

  const copy = async (label, text) => {
    if (!text) return;
    if (await copyText(text)) toast.success(`${label} copied`);
    else toast.error(`Could not copy the ${label.toLowerCase()}`);
  };

  return (
    <Box className="kit-builder">
      <Flex className="kit-builder-head" justify="space-between" align="flex-end" gap="16px" wrap="wrap">
        <Box>
          <Text className="kit-builder-title">My kit</Text>
          <Text className="kit-builder-subtitle">
            {componentNames.length} {componentNames.length === 1 ? 'component' : 'components'} · package.json
            dependencies and install commands
          </Text>
        </Box>
        <label className="kit-builder-variant">
          <span>Variant</span>
          <select value={variant} onChange={event => setVariant(event.target.value)}>
            {KIT_VARIANTS.map(value => (
              <option key={value} value={value}>
                {VARIANT_LABELS[value]}
              </option>
            ))}
          </select>
        </label>
      </Flex>

      <pre className="kit-builder-code" aria-label="package.json dependencies">
        {kit.packageJson}
      </pre>

      <Flex className="kit-builder-actions" gap="8px" wrap="wrap">
        <button type="button" onClick={() => copy('package.json', kit.packageJson)}>
          Copy package.json
        </button>
        <button
          type="button"
          onClick={() => copy('Install command', kit.installCommand)}
          disabled={!kit.installCommand}
        >
          Copy npm install
        </button>
        <button type="button" onClick={() => copy('Add command', kit.addCommand)}>
          Copy add command
        </button>
      </Flex>
    </Box>
  );
};

export default KitBuilder;
