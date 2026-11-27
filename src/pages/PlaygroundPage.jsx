import { useMemo, useState } from 'react';
import { Box, Flex, Heading, Input, Text } from '@chakra-ui/react';

import usePageSEO from '../hooks/usePageSEO';
import { getComponentCatalog } from '../utils/catalog';

const PlaygroundPage = () => {
  const items = useMemo(() => getComponentCatalog(), []);
  const [query, setQuery] = useState('');
  const [activePath, setActivePath] = useState(items[0]?.path ?? null);
  const active = items.find(item => item.path === activePath) ?? items[0];

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items;
    return items.filter(item =>
      `${item.name} ${item.category} ${item.path} ${(item.meta.tags ?? []).join(' ')}`.toLowerCase().includes(needle)
    );
  }, [items, query]);

  usePageSEO({
    title: 'Playground — Kinora',
    description: 'Internal QA playground for every Kinora component demo.',
    path: '/playground',
    robots: 'noindex, nofollow'
  });

  return (
    <Box p={{ base: 4, md: 8 }}>
      <Flex
        align={{ base: 'flex-start', md: 'flex-end' }}
        justify="space-between"
        direction={{ base: 'column', md: 'row' }}
        gap={4}
        mb={6}
      >
        <Box>
          <Text fontSize="xs" letterSpacing="0.14em" textTransform="uppercase" color="whiteAlpha.600">
            Internal QA
          </Text>
          <Heading as="h1" size="lg" mt={1}>
            Playground
          </Heading>
          <Text mt={2} color="whiteAlpha.700" maxW="640px">
            Every component in one place. Demos load on demand inside an iframe with{' '}
            <code>sandbox=&quot;allow-scripts&quot;</code>, so component code cannot read this page, its cookies or its
            storage.
          </Text>
        </Box>
        <Input
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Filter components…"
          aria-label="Filter components"
          maxW={{ base: '100%', md: '320px' }}
          bg="whiteAlpha.100"
        />
      </Flex>

      <Flex gap={6} align="flex-start" direction={{ base: 'column', lg: 'row' }}>
        <Box
          as="nav"
          aria-label="Components"
          w={{ base: '100%', lg: '280px' }}
          maxH={{ base: '280px', lg: '70vh' }}
          overflowY="auto"
          borderWidth="1px"
          borderColor="whiteAlpha.200"
          borderRadius="xl"
          p={2}
          flexShrink={0}
        >
          {filtered.map(item => {
            const selected = active?.path === item.path;
            return (
              <Box
                as="button"
                key={item.path}
                type="button"
                onClick={() => setActivePath(item.path)}
                aria-current={selected ? 'true' : undefined}
                display="block"
                w="100%"
                textAlign="left"
                px={3}
                py={2}
                mb={1}
                borderRadius="lg"
                bg={selected ? 'whiteAlpha.200' : 'transparent'}
                _hover={{ bg: 'whiteAlpha.100' }}
              >
                <Text fontSize="sm" fontWeight={selected ? 'semibold' : 'medium'}>
                  {item.name}
                </Text>
                <Text fontSize="xs" color="whiteAlpha.600">
                  {item.category}
                </Text>
              </Box>
            );
          })}
          {!filtered.length && (
            <Text px={3} py={4} fontSize="sm" color="whiteAlpha.600">
              No components match “{query}”.
            </Text>
          )}
        </Box>

        <Box flex="1" minW={0}>
          {active ? (
            <>
              <Flex align="center" justify="space-between" gap={4} mb={3} wrap="wrap">
                <Box>
                  <Text fontSize="sm" fontWeight="semibold">
                    {active.name}
                  </Text>
                  <Text fontSize="xs" color="whiteAlpha.600">
                    {active.path} · {active.category}
                  </Text>
                </Box>
                <Box
                  as="a"
                  href={`/embed/${active.categorySlug}/${active.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  fontSize="sm"
                  color="blue.300"
                  _hover={{ textDecoration: 'underline' }}
                >
                  Open embed ↗
                </Box>
              </Flex>
              <Box
                as="iframe"
                key={active.path}
                src={`/embed/${active.categorySlug}/${active.slug}`}
                title={`${active.name} demo`}
                sandbox="allow-scripts"
                loading="lazy"
                w="100%"
                h="520px"
                borderWidth="1px"
                borderColor="whiteAlpha.200"
                borderRadius="xl"
                bg="black"
              />
              <Text mt={3} fontSize="xs" color="whiteAlpha.600">
                The iframe is sandboxed with scripts only. If a demo needs a network request, it runs inside that opaque
                origin, never in the app origin.
              </Text>
            </>
          ) : (
            <Text color="whiteAlpha.600">No components are available.</Text>
          )}
        </Box>
      </Flex>
    </Box>
  );
};

export default PlaygroundPage;
